import Product from "../models/Product.js";

// Small helper: every product route needs the user's businessId.
// If they haven't finished onboarding yet, there's nothing to scope products to.
const requireBusiness = (req, res) => {
  if (!req.user.businessId) {
    res.status(400).json({
      success: false,
      message: "Please finish setting up your business before adding products.",
    });
    return null;
  }
  return req.user.businessId;
};

const isClientValidationError = (error) =>
  error.name === "ValidationError" || error.name === "CastError";

// GET /api/products
export const getProducts = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    const products = await Product.find({ businessId }).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/products/:id
export const getProduct = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    const product = await Product.findOne({ _id: req.params.id, businessId });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, product });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ success: false, message: error.message });
  }
};

// PUT /api/products/:id — stock is managed only through purchases and sales.
export const updateProduct = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    if (Object.prototype.hasOwnProperty.call(body, "quantity")) {
      return res.status(400).json({
        success: false,
        message: "Quantity cannot be edited directly. Record a purchase to restock inventory.",
      });
    }

    const editableFields = ["name", "price", "category", "image"];
    const fieldsToUpdate = editableFields.filter((field) =>
      Object.prototype.hasOwnProperty.call(body, field)
    );
    if (fieldsToUpdate.length === 0) {
      return res.status(400).json({ success: false, message: "No editable product fields were provided" });
    }

    const product = await Product.findOne({ _id: req.params.id, businessId });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    for (const field of fieldsToUpdate) {
      product[field] = body[field];
    }
    await product.save();

    res.json({ success: true, product });
  } catch (error) {
    res.status(isClientValidationError(error) ? 400 : 500).json({ success: false, message: error.message });
  }
};

// DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    const product = await Product.findOneAndDelete({ _id: req.params.id, businessId });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ success: false, message: error.message });
  }
};
