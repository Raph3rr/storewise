import mongoose from "mongoose";

const PurchaseSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Purchase quantity must be a whole number",
      },
    },
    unitCost: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isFinite,
        message: "Unit cost must be finite",
      },
    },
    totalCost: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isFinite,
        message: "Total cost must be finite",
      },
    },
    purchasedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    supplier: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

PurchaseSchema.index({ businessId: 1, purchasedAt: -1 });

export default mongoose.model("Purchase", PurchaseSchema);
