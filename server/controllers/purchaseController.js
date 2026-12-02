import mongoose from "mongoose";
import Product from "../models/Product.js";
import Purchase from "../models/Purchase.js";

const requireBusiness = (req, res) => {
  if (!req.user.businessId) {
    res.status(400).json({
      success: false,
      message: "Please finish setting up your business before recording purchases.",
    });
    return null;
  }
  return req.user.businessId;
};

const isClientValidationError = (error) =>
  error.name === "ValidationError" || error.name === "CastError";

// GET /api/purchases
export const getPurchases = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    const purchases = await Purchase.find({ businessId }).sort({ purchasedAt: -1, createdAt: -1 });
    res.json({ success: true, purchases });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ success: false, message: error.message });
  }
};

// GET /api/purchases/:id
export const getPurchase = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    const purchase = await Purchase.findOne({ _id: req.params.id, businessId });
    if (!purchase) {
      return res.status(404).json({ success: false, message: "Purchase not found" });
    }
    res.json({ success: true, purchase });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ success: false, message: error.message });
  }
};

// POST /api/purchases
// Body: either { productId, quantity, unitCost, ... } or
// { newProduct: { name, price?, category?, image? }, quantity, unitCost, ... }.
export const createPurchase = async (req, res) => {
  const businessId = requireBusiness(req, res);
  if (!businessId) return;

  const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
  const { productId, newProduct, quantity, unitCost, purchasedAt, supplier, notes } = body;
  const isNewProductPurchase = newProduct !== undefined;

  if (isNewProductPurchase === Boolean(productId)) {
    return res.status(400).json({
      success: false,
      message: "Provide exactly one of productId or newProduct.",
    });
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ success: false, message: "Quantity must be a whole number of at least 1." });
  }
  if (typeof unitCost !== "number" || !Number.isFinite(unitCost) || unitCost < 0) {
    return res.status(400).json({ success: false, message: "Unit cost must be a finite nonnegative number." });
  }

  const purchaseDate = purchasedAt === undefined ? new Date() : new Date(purchasedAt);
  if (Number.isNaN(purchaseDate.getTime())) {
    return res.status(400).json({ success: false, message: "purchasedAt must be a valid date." });
  }
  if ((supplier !== undefined && typeof supplier !== "string") || (notes !== undefined && typeof notes !== "string")) {
    return res.status(400).json({ success: false, message: "supplier and notes must be strings." });
  }

  if (isNewProductPurchase) {
    if (!newProduct || typeof newProduct !== "object" || Array.isArray(newProduct)) {
      return res.status(400).json({ success: false, message: "newProduct must be an object." });
    }
    if (typeof newProduct.name !== "string" || !newProduct.name.trim()) {
      return res.status(400).json({ success: false, message: "A product name is required." });
    }
    if (
      newProduct.price !== undefined &&
      newProduct.price !== null &&
      (typeof newProduct.price !== "number" || !Number.isFinite(newProduct.price) || newProduct.price < 0)
    ) {
      return res.status(400).json({ success: false, message: "Selling price must be null or a finite nonnegative number." });
    }
    if (newProduct.category !== undefined && typeof newProduct.category !== "string") {
      return res.status(400).json({ success: false, message: "Product category must be a string." });
    }
    if (newProduct.image !== undefined && newProduct.image !== null && typeof newProduct.image !== "string") {
      return res.status(400).json({ success: false, message: "Product image must be a string or null." });
    }
  }

  const totalCost = quantity * unitCost;
  if (!Number.isFinite(totalCost)) {
    return res.status(400).json({ success: false, message: "Purchase total must be finite." });
  }

  let session;
  try {
    session = await mongoose.startSession();
    let createdPurchase;
    let updatedProduct;

    // Keeping the catalogue update and its purchase record in one transaction
    // prevents inventory from changing without a corresponding audit record.
    await session.withTransaction(async () => {
      let product;
      if (isNewProductPurchase) {
        product = new Product({
          businessId,
          name: newProduct.name,
          price: newProduct.price === undefined ? null : newProduct.price,
          quantity: 0,
          weightedAverageCost: null,
          category: newProduct.category,
          image: newProduct.image,
        });
        await product.save({ session });
      } else {
        product = await Product.findOne({ _id: productId, businessId }).session(session);
        if (!product) {
          const error = new Error("Product not found");
          error.statusCode = 404;
          throw error;
        }
      }

      const oldQuantity = product.quantity;
      if (!Number.isFinite(oldQuantity) || oldQuantity < 0) {
        const error = new Error("Product inventory is invalid; purchase was not recorded.");
        error.statusCode = 409;
        throw error;
      }

      const oldAverageCost = product.weightedAverageCost;
      if (oldQuantity === 0) {
        product.weightedAverageCost = unitCost;
      } else if (
        Number.isFinite(oldAverageCost) &&
        oldAverageCost >= 0
      ) {
        product.weightedAverageCost =
          (oldQuantity * oldAverageCost + quantity * unitCost) / (oldQuantity + quantity);
      } else {
        // Historical cost is unknown for existing stock. Keep it unknown rather
        // than applying this incoming cost to units whose cost is unrecorded.
        product.weightedAverageCost = null;
      }

      product.quantity = oldQuantity + quantity;
      if (!Number.isFinite(product.quantity)) {
        const error = new Error("Resulting inventory is invalid; purchase was not recorded.");
        error.statusCode = 409;
        throw error;
      }
      await product.save({ session });

      createdPurchase = new Purchase({
        businessId,
        productId: product._id,
        productName: product.name,
        quantity,
        unitCost,
        totalCost,
        purchasedAt: purchaseDate,
        supplier: supplier || "",
        notes: notes || "",
      });
      await createdPurchase.save({ session });
      updatedProduct = product;
    });

    res.status(201).json({ success: true, purchase: createdPurchase, product: updatedProduct });
  } catch (error) {
    const statusCode = error.statusCode || (isClientValidationError(error) ? 400 : 500);
    res.status(statusCode).json({ success: false, message: error.message });
  } finally {
    if (session) {
      try {
        await session.endSession();
      } catch (endSessionError) {
        console.error(`Failed to release purchase transaction session: ${endSessionError.message}`);
      }
    }
  }
};
