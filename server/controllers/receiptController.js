import Receipt from "../models/Receipt.js";
import Sale from "../models/Sale.js";
import Business from "../models/Business.js";

// GET /api/receipts (protected) — active receipts for the logged-in business
export const getReceipts = async (req, res) => {
  try {
    if (!req.user.businessId) {
      return res.status(400).json({ success: false, message: "Set up your business first" });
    }
    const receipts = await Receipt.find({ businessId: req.user.businessId, revokedAt: null })
      .populate({ path: "saleId", select: "-items.unitCostAtSale -items.costSubtotalAtSale" })
      .sort({ createdAt: -1 });
    res.json({ success: true, receipts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/receipts/:id (protected) — owner's detail view of an active receipt
export const getReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findOne({
      _id: req.params.id,
      businessId: req.user.businessId,
      revokedAt: null,
    }).populate({ path: "saleId", select: "-items.unitCostAtSale -items.costSubtotalAtSale" });
    if (!receipt) return res.status(404).json({ success: false, message: "Receipt not found" });
    res.json({ success: true, receipt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/receipts/:id (protected) — revoke link only; do not mutate sale or stock
export const revokeReceipt = async (req, res) => {
  try {
    if (!req.user.businessId) {
      return res.status(400).json({ success: false, message: "Set up your business first" });
    }
    const receipt = await Receipt.findOneAndUpdate(
      { _id: req.params.id, businessId: req.user.businessId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
      { new: true }
    );
    if (!receipt) return res.status(404).json({ success: false, message: "Active receipt not found" });
    return res.json({
      success: true,
      message: "Receipt revoked. Its shareable link no longer works; the sale and product stock were not changed.",
      revokedAt: receipt.revokedAt,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/receipts/public/:token (public) — customer view of a live share link
export const getPublicReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findOne({ token: req.params.token, revokedAt: null });
    if (!receipt) return res.status(404).json({ success: false, message: "Receipt not found" });

    const sale = await Sale.findById(receipt.saleId);
    const business = await Business.findById(receipt.businessId).select(
      "name logo slogan phone email address city state receiptSettings"
    );
    if (!sale || !business) return res.status(404).json({ success: false, message: "Receipt not found" });

    res.json({
      success: true,
      receipt: {
        createdAt: receipt.createdAt,
        business,
        sale: {
          customerName: sale.customerName,
          items: sale.items.map(({ name, price, quantity, subtotal }) => ({ name, price, quantity, subtotal })),
          total: sale.total,
          createdAt: sale.createdAt,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
