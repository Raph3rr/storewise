import mongoose from "mongoose";

const nullableNonnegativeNumber = (value) =>
  value === null || value === undefined || (Number.isFinite(value) && value >= 0);

const ProductSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    // A product may be added through a purchase before it is ready to sell.
    price: {
      type: Number,
      default: null,
      min: 0,
      validate: {
        validator: nullableNonnegativeNumber,
        message: "Price must be a finite nonnegative number or null",
      },
    },
    quantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Null means historical cost is unknown; never infer it from a new purchase
    // when there is existing stock with no recorded average cost.
    weightedAverageCost: {
      type: Number,
      default: null,
      min: 0,
      validate: {
        validator: nullableNonnegativeNumber,
        message: "Weighted average cost must be a finite nonnegative number or null",
      },
    },
    category: {
      type: String,
      trim: true,
    },
    image: {
      type: String, // URL — Cloudinary upload wired up in a later phase
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Product", ProductSchema);
