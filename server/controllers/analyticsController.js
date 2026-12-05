import Business from "../models/Business.js";
import Expense from "../models/Expense.js";
import Product from "../models/Product.js";
import Purchase from "../models/Purchase.js";
import Sale from "../models/Sale.js";
import Subscription from "../models/Subscription.js";
import { addCalendarDay, buildAnalyticsReport, isDateOnly, startOfDayInTimeZone } from "../utils/analyticsMath.js";

const requireBusiness = (req, res) => {
  if (!req.user.businessId) {
    res.status(400).json({ success: false, message: "Please finish setting up your business first." });
    return null;
  }
  return req.user.businessId;
};

const hasPremiumAccess = async (businessId, userEmail) => {
  const email = typeof userEmail === "string" ? userEmail.trim().toLowerCase() : "";
  const testPremiumEmails = (process.env.PREMIUM_TEST_EMAILS || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  if (email && testPremiumEmails.includes(email)) return true;

  return Boolean(await Subscription.exists({
    businessId,
    plan: "premium",
    status: "active",
    $or: [{ currentPeriodEnd: null }, { currentPeriodEnd: { $gt: new Date() } }],
  }));
};

// GET /api/analytics?from=YYYY-MM-DD&to=YYYY-MM-DD&timeZone=IANA_ZONE
export const getAnalytics = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;

    if (!(await hasPremiumAccess(businessId, req.user.email))) {
      return res.status(403).json({ success: false, code: "PREMIUM_REQUIRED", message: "Analytics is available to Premium workspaces." });
    }

    const { from, to } = req.query;
    const timeZone = typeof req.query.timeZone === "string" && req.query.timeZone.trim() ? req.query.timeZone.trim() : "UTC";
    if (!isDateOnly(from) || !isDateOnly(to)) {
      return res.status(400).json({ success: false, message: "Use valid from and to dates in YYYY-MM-DD format." });
    }
    if (from > to) return res.status(400).json({ success: false, message: "The start date must be on or before the end date." });
    const days = (Date.parse(`${to}T00:00:00.000Z`) - Date.parse(`${from}T00:00:00.000Z`)) / 86400000 + 1;
    if (days > 366) return res.status(400).json({ success: false, message: "Analytics date ranges are limited to 366 days." });

    let salesStart;
    let salesEnd;
    try {
      new Intl.DateTimeFormat("en-US", { timeZone });
      salesStart = startOfDayInTimeZone(from, timeZone);
      salesEnd = startOfDayInTimeZone(addCalendarDay(to), timeZone);
    } catch {
      return res.status(400).json({ success: false, message: "Enter a valid IANA time zone." });
    }

    const purchaseStart = new Date(`${from}T00:00:00.000Z`);
    const purchaseEnd = new Date(`${addCalendarDay(to)}T00:00:00.000Z`);
    const [sales, purchases, expenses, products, business] = await Promise.all([
      Sale.find({ businessId, createdAt: { $gte: salesStart, $lt: salesEnd } })
        .select("total createdAt items.productId items.name items.price items.quantity items.subtotal +items.unitCostAtSale +items.costSubtotalAtSale")
        .lean(),
      Purchase.find({ businessId, purchasedAt: { $gte: purchaseStart, $lt: purchaseEnd } }).select("productId productName quantity unitCost totalCost purchasedAt").lean(),
      Expense.find({ businessId, expenseDate: { $gte: purchaseStart, $lt: purchaseEnd } }).select("amount category expenseDate").lean(),
      Product.find({ businessId }).select("name quantity price category").lean(),
      Business.findById(businessId).select("lowStockThreshold").lean(),
    ]);

    const report = buildAnalyticsReport({
      sales,
      purchases,
      expenses,
      products,
      threshold: business?.lowStockThreshold ?? 5,
      from,
      to,
      timeZone,
    });
    res.json({ success: true, report });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ success: false, message: error.message });
  }
};
