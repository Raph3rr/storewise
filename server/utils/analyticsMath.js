const toCents = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 100) : 0;
};
const fromCents = (value) => Number((value / 100).toFixed(2));
const datePartsFormatter = (timeZone) => new Intl.DateTimeFormat("en-CA", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const zonedDateKey = (value, formatter) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = Object.fromEntries(formatter.formatToParts(date).filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};

const dateOnlyKey = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
};

const nextDateKey = (dateKey) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
};

export const buildAnalyticsReport = ({ sales, purchases, expenses, products, threshold, from, to, timeZone }) => {
  const salesFormatter = datePartsFormatter(timeZone);
  const buckets = new Map();
  for (let day = from; day <= to; day = nextDateKey(day)) {
    buckets.set(day, {
      revenueCents: 0,
      cogsCents: 0,
      purchaseSpendCents: 0,
      expenseCents: 0,
      saleCount: 0,
      unknownCostLines: 0,
    });
  }

  let revenueCents = 0;
  let knownCogsCents = 0;
  let salesCount = 0;
  let knownCostLines = 0;
  let unknownCostLines = 0;
  let knownCostUnits = 0;
  let unknownCostUnits = 0;
  let knownCostRevenueCents = 0;
  const productsById = new Map();

  for (const sale of sales) {
    const dayKey = zonedDateKey(sale.createdAt, salesFormatter);
    const bucket = buckets.get(dayKey);
    if (!bucket) continue;
    const saleRevenueCents = toCents(sale.total);
    revenueCents += saleRevenueCents;
    bucket.revenueCents += saleRevenueCents;
    bucket.saleCount += 1;
    salesCount += 1;

    for (const item of sale.items || []) {
      const quantity = Number(item.quantity) || 0;
      const lineRevenueCents = toCents(item.subtotal ?? Number(item.price || 0) * quantity);
      const recordedSubtotal = item.costSubtotalAtSale;
      const recordedUnitCost = item.unitCostAtSale;
      const hasRecordedSubtotal = typeof recordedSubtotal === "number" && Number.isFinite(recordedSubtotal) && recordedSubtotal >= 0;
      const hasRecordedUnitCost = typeof recordedUnitCost === "number" && Number.isFinite(recordedUnitCost) && recordedUnitCost >= 0;

      if (hasRecordedSubtotal || hasRecordedUnitCost) {
        const lineCogsCents = hasRecordedSubtotal ? toCents(recordedSubtotal) : toCents(recordedUnitCost * quantity);
        knownCogsCents += lineCogsCents;
        bucket.cogsCents += lineCogsCents;
        knownCostLines += 1;
        knownCostUnits += quantity;
        knownCostRevenueCents += lineRevenueCents;
      } else {
        unknownCostLines += 1;
        unknownCostUnits += quantity;
        bucket.unknownCostLines += 1;
      }

      const productKey = item.productId ? String(item.productId) : `name:${item.name || "Unknown item"}`;
      const product = productsById.get(productKey) || { productId: item.productId ? String(item.productId) : null, name: item.name || "Unknown item", quantitySold: 0, revenueCents: 0 };
      product.quantitySold += quantity;
      product.revenueCents += lineRevenueCents;
      productsById.set(productKey, product);
    }
  }

  let purchaseSpendCents = 0;
  let purchasesCount = 0;
  for (const purchase of purchases) {
    const dayKey = dateOnlyKey(purchase.purchasedAt);
    const bucket = buckets.get(dayKey);
    if (!bucket) continue;
    const costCents = toCents(purchase.totalCost);
    purchaseSpendCents += costCents;
    bucket.purchaseSpendCents += costCents;
    purchasesCount += 1;
  }

  let expenseCents = 0;
  let expensesCount = 0;
  const expenseCategories = new Map();
  for (const expense of expenses) {
    const dayKey = dateOnlyKey(expense.expenseDate);
    const bucket = buckets.get(dayKey);
    if (!bucket) continue;
    const amountCents = toCents(expense.amount);
    expenseCents += amountCents;
    bucket.expenseCents += amountCents;
    expensesCount += 1;
    const category = expense.category || "Other";
    expenseCategories.set(category, (expenseCategories.get(category) || 0) + amountCents);
  }

  const cogsComplete = unknownCostLines === 0;
  const cogsCents = cogsComplete ? knownCogsCents : null;
  const grossProfitCents = cogsComplete ? revenueCents - knownCogsCents : null;
  const netProfitCents = cogsComplete ? revenueCents - knownCogsCents - expenseCents : null;
  const stockThreshold = Number.isFinite(Number(threshold)) ? Number(threshold) : 5;
  const stock = {
    productCount: products.length,
    lowStockCount: products.filter((product) => Number(product.quantity) > 0 && Number(product.quantity) <= stockThreshold).length,
    outOfStockCount: products.filter((product) => Number(product.quantity) <= 0).length,
    lowStockThreshold: stockThreshold,
  };

  const trends = [...buckets.entries()].map(([date, bucket]) => {
    const dayCogsComplete = bucket.unknownCostLines === 0;
    return {
      date,
      revenue: fromCents(bucket.revenueCents),
      cogs: dayCogsComplete ? fromCents(bucket.cogsCents) : null,
      grossProfit: dayCogsComplete ? fromCents(bucket.revenueCents - bucket.cogsCents) : null,
      purchaseSpend: fromCents(bucket.purchaseSpendCents),
      expenses: fromCents(bucket.expenseCents),
      salesCount: bucket.saleCount,
    };
  });

  return {
    period: { from, to, timeZone, salesDateField: "createdAt", purchaseDateField: "purchasedAt", expenseDateField: "expenseDate" },
    costingMethod: "weighted-average",
    metrics: {
      revenue: fromCents(revenueCents),
      cogs: cogsCents === null ? null : fromCents(cogsCents),
      knownCogs: fromCents(knownCogsCents),
      grossProfit: grossProfitCents === null ? null : fromCents(grossProfitCents),
      expenses: fromCents(expenseCents),
      netProfit: netProfitCents === null ? null : fromCents(netProfitCents),
      purchaseSpend: fromCents(purchaseSpendCents),
      salesCount,
      purchasesCount,
      expensesCount,
    },
    cogsCoverage: {
      complete: cogsComplete,
      knownLines: knownCostLines,
      unknownLines: unknownCostLines,
      knownUnits: knownCostUnits,
      unknownUnits: unknownCostUnits,
      knownCostRevenue: fromCents(knownCostRevenueCents),
    },
    trends,
    expenseBreakdown: [...expenseCategories.entries()]
      .map(([category, amount]) => ({ category, amount: fromCents(amount) }))
      .sort((a, b) => b.amount - a.amount),
    topProducts: [...productsById.values()]
      .map((product) => ({ ...product, revenue: fromCents(product.revenueCents) }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5),
    stock,
  };
};

export const isDateOnly = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

export const addCalendarDay = nextDateKey;

export const startOfDayInTimeZone = (dateKey, timeZone) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  const targetLocalAsUtc = Date.UTC(year, month - 1, day);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  let guess = targetLocalAsUtc;
  for (let iteration = 0; iteration < 4; iteration += 1) {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(guess)).filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)]));
    const representedLocalAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const adjustment = targetLocalAsUtc - representedLocalAsUtc;
    guess += adjustment;
    if (adjustment === 0) break;
  }
  return new Date(guess);
};
