import Sale from "../models/Sale.js";
import Product from "../models/Product.js";
import Receipt from "../models/Receipt.js";
import Invoice from "../models/Invoice.js";

const saleForResponse = (sale) => {
  const record = typeof sale.toObject === "function" ? sale.toObject() : sale;
  return {
    ...record,
    items: (record.items || []).map((item) => {
      const safeItem = { ...item };
      delete safeItem.unitCostAtSale;
      delete safeItem.costSubtotalAtSale;
      return safeItem;
    }),
  };
};

const requireBusiness = (req, res) => {
  if (!req.user.businessId) {
    res.status(400).json({
      success: false,
      message: "Please finish setting up your business before recording sales.",
    });
    return null;
  }
  return req.user.businessId;
};

// POST /api/sales
// Body: { customerId?, customerName?, items: [{ productId, quantity }] }
export const createSale = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    const { customerId, customerName, items, invoiceId } = req.body || {};

    let invoice = null;
    const invoiceQuantities = new Map();
    if (invoiceId !== undefined) {
      if (typeof invoiceId !== "string" || !/^[a-f\d]{24}$/i.test(invoiceId)) {
        return res.status(400).json({ success: false, message: "Invalid invoice reference" });
      }
      invoice = await Invoice.findOne({ _id: invoiceId, businessId });
      if (!invoice) {
        return res.status(404).json({ success: false, message: "Invoice not found" });
      }
      if (invoice.status !== "paid") {
        return res.status(400).json({ success: false, message: "Mark the invoice paid before recording its sale" });
      }
      for (const line of invoice.items) {
        if (!line.productId || !Number.isFinite(line.price) || line.price < 0) continue;
        const key = `${line.productId.toString()}:${line.price}`;
        invoiceQuantities.set(key, (invoiceQuantities.get(key) || 0) + line.quantity);
      }
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "At least one item is required" });
    }

    // Look up every product first and validate stock and price BEFORE saving
    // anything, so invalid line items never partially create a sale.
    const resolvedItems = [];
    const requestedQuantities = new Map();
    for (const item of items) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return res.status(400).json({ success: false, message: "Each sale item must be an object" });
      }
      const { productId, quantity } = item;
      if (!productId || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ success: false, message: "Each item needs a productId and a whole-number quantity of at least 1" });
      }

      const product = await Product.findOne({ _id: productId, businessId });
      if (!product) {
        return res.status(404).json({ success: false, message: `Product not found: ${productId}` });
      }
      if (typeof product.price !== "number" || !Number.isFinite(product.price) || product.price < 0) {
        return res.status(400).json({
          success: false,
          message: `Set a valid selling price for "${product.name}" before recording a sale`,
        });
      }
      const productKey = product._id.toString();
      const requestedQuantity = (requestedQuantities.get(productKey) || 0) + quantity;
      requestedQuantities.set(productKey, requestedQuantity);
      if (!Number.isFinite(product.quantity) || product.quantity < requestedQuantity) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for "${product.name}" — ${requestedQuantity} requested, ${product.quantity} available`,
        });
      }

      let salePrice = product.price;
      const invoicePrice = item.invoicePrice;
      if (invoice) {
        if (typeof invoicePrice !== "number" || !Number.isFinite(invoicePrice) || invoicePrice < 0) {
          return res.status(400).json({ success: false, message: "Each invoice sale item must include its valid invoice price" });
        }
        const snapshotKey = `${product._id.toString()}:${invoicePrice}`;
        const remainingInvoiceQuantity = invoiceQuantities.get(snapshotKey);
        if (remainingInvoiceQuantity === undefined) {
          return res.status(400).json({ success: false, message: "Sale item does not match a product line on the paid invoice" });
        }
        if (quantity > remainingInvoiceQuantity) {
          return res.status(400).json({ success: false, message: "Sale quantity exceeds the quantity on the paid invoice" });
        }
        salePrice = invoicePrice;
        invoiceQuantities.set(snapshotKey, remainingInvoiceQuantity - quantity);
      }

      resolvedItems.push({
        productId: product._id,
        name: product.name,
        price: salePrice,
        quantity,
        subtotal: salePrice * quantity,
        unitCostAtSale: Number.isFinite(product.weightedAverageCost) && product.weightedAverageCost >= 0
          ? product.weightedAverageCost
          : null,
        costSubtotalAtSale: Number.isFinite(product.weightedAverageCost) && product.weightedAverageCost >= 0
          ? Number((product.weightedAverageCost * quantity).toFixed(2))
          : null,
      });
    }

    if (invoice && [...invoiceQuantities.values()].some((remainingQuantity) => remainingQuantity !== 0)) {
      return res.status(400).json({ success: false, message: "Sale items must include the full product quantities listed on the paid invoice" });
    }

    const total = resolvedItems.reduce((sum, item) => sum + item.subtotal, 0);
    if (!Number.isFinite(total)) {
      return res.status(400).json({ success: false, message: "Sale total must be finite" });
    }

    // All validated — now actually deduct stock and save the sale.
    for (const item of resolvedItems) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { quantity: -item.quantity } });
    }

    const sale = await Sale.create({
      businessId,
      customerId: customerId || null,
      customerName: customerName || "Walk-in customer",
      items: resolvedItems,
      total,
    });

    // Every sale automatically gets a receipt with a shareable public link.
    const receipt = await Receipt.create({ businessId, saleId: sale._id });

    res.status(201).json({ success: true, sale: saleForResponse(sale), receipt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/sales
export const getSales = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    const sales = await Sale.find({ businessId }).sort({ createdAt: -1 });
    res.json({ success: true, sales: sales.map(saleForResponse) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/sales/:id
export const getSale = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    const sale = await Sale.findOne({ _id: req.params.id, businessId });
    if (!sale) {
      return res.status(404).json({ success: false, message: "Sale not found" });
    }
    res.json({ success: true, sale: saleForResponse(sale) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
