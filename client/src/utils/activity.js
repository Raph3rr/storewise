const asDate = (value) => {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date : new Date(0);
};

export const buildActivityFeed = ({ sales = [], purchases = [], expenses = [] }) => {
  const saleEvents = sales.map((sale) => ({
    id: `sale-${sale._id}`,
    type: "sales",
    title: "Sale recorded",
    description: sale.customerName || "Walk-in customer",
    detail: `${sale.items?.length || 0} item${sale.items?.length === 1 ? "" : "s"}`,
    amount: Number(sale.total || 0),
    date: asDate(sale.createdAt),
    to: `/sales/${sale._id}`,
  }));

  const purchaseEvents = purchases.map((purchase) => ({
    id: `purchase-${purchase._id}`,
    type: "purchases",
    title: "Stock purchased",
    description: purchase.productName || "Product purchase",
    detail: `${purchase.quantity || 0} unit${purchase.quantity === 1 ? "" : "s"}`,
    amount: Number(purchase.totalCost || 0),
    date: asDate(purchase.createdAt || purchase.purchasedAt),
    to: "/purchases",
  }));

  const expenseEvents = expenses.map((expense) => ({
    id: `expense-${expense._id}`,
    type: "expenses",
    title: "Expense recorded",
    description: expense.category || "Business expense",
    detail: expense.description || "Business expense",
    amount: Number(expense.amount || 0),
    date: asDate(expense.createdAt),
    to: "/expenses",
  }));

  return [...saleEvents, ...purchaseEvents, ...expenseEvents].sort(
    (a, b) => b.date - a.date,
  );
};
