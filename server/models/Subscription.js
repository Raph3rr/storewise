import mongoose from "mongoose";

const SubscriptionSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    plan: {
      type: String,
      enum: ["free", "premium"],
      required: true,
      default: "free",
    },
    status: {
      type: String,
      enum: ["active", "inactive", "cancelled", "past_due"],
      required: true,
      default: "inactive",
    },
    currentPeriodEnd: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

SubscriptionSchema.index({ businessId: 1, plan: 1, status: 1, currentPeriodEnd: 1 });

export default mongoose.model("Subscription", SubscriptionSchema);
