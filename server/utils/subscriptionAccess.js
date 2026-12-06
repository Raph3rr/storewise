import Subscription from "../models/Subscription.js";

/**
 * Shared Premium access check for server-side feature gating.
 * PREMIUM_TEST_EMAILS is a temporary allowlist for controlled testing;
 * production access is determined by an active, unexpired Premium subscription.
 */
export const hasPremiumAccess = async ({ businessId, userEmail }) => {
  const email = typeof userEmail === "string" ? userEmail.trim().toLowerCase() : "";
  const testPremiumEmails = (process.env.PREMIUM_TEST_EMAILS || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  if (email && testPremiumEmails.includes(email)) return true;
  if (!businessId) return false;

  return Boolean(
    await Subscription.exists({
      businessId,
      plan: "premium",
      status: "active",
      $or: [
        { currentPeriodEnd: null },
        { currentPeriodEnd: { $gt: new Date() } },
      ],
    }),
  );
};
