import Expense from "../models/Expense.js";

const requireBusiness = (req, res) => {
  if (!req.user.businessId) {
    res.status(400).json({ success: false, message: "Please finish setting up your business before recording expenses." });
    return null;
  }
  return req.user.businessId;
};

const parseDateOnly = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
};

const validateBody = (body) => {
  const source = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const amount = source.amount;
  const expenseDate = parseDateOnly(source.expenseDate);
  const category = typeof source.category === "string" ? source.category.trim() : "";
  const description = source.description === undefined ? "" : source.description;

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return { error: "Enter an expense amount greater than zero." };
  }
  if (!expenseDate) return { error: "Enter a valid expense date." };
  if (!category || category.length > 60) return { error: "Choose or enter an expense category (up to 60 characters)." };
  if (typeof description !== "string" || description.length > 500) {
    return { error: "Description must be text no longer than 500 characters." };
  }

  return {
    value: {
      amount,
      expenseDate,
      category,
      description: description.trim(),
    },
  };
};

// GET /api/expenses
export const getExpenses = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;
    const expenses = await Expense.find({ businessId }).sort({ expenseDate: -1, createdAt: -1 });
    res.json({ success: true, expenses });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ success: false, message: error.message });
  }
};

// POST /api/expenses
export const createExpense = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;
    const validated = validateBody(req.body);
    if (validated.error) return res.status(400).json({ success: false, message: validated.error });
    const expense = await Expense.create({ ...validated.value, businessId });
    res.status(201).json({ success: true, expense });
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ success: false, message: error.message });
  }
};

// PUT /api/expenses/:id
export const updateExpense = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;
    const validated = validateBody(req.body);
    if (validated.error) return res.status(400).json({ success: false, message: validated.error });
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, businessId },
      { $set: validated.value },
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ success: false, message: "Expense not found." });
    res.json({ success: true, expense });
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ success: false, message: error.message });
  }
};

// DELETE /api/expenses/:id
export const deleteExpense = async (req, res) => {
  try {
    const businessId = requireBusiness(req, res);
    if (!businessId) return;
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, businessId });
    if (!expense) return res.status(404).json({ success: false, message: "Expense not found." });
    res.json({ success: true, message: "Expense deleted." });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ success: false, message: error.message });
  }
};
