import { useEffect, useMemo, useState } from "react";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import Input from "../components/common/Input.jsx";
import PageSkeleton from "../components/common/PageSkeleton.jsx";
import DonutChart from "../components/charts/DonutChart.jsx";
import Modal from "../components/common/Modal.jsx";

const CATEGORIES = [
  "Transport",
  "Fuel",
  "Staff wages",
  "Electricity / NEPA",
  "Rent",
  "Repairs",
  "Supplies",
  "Other",
];
const localToday = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const dateInputValue = (value) =>
  value ? new Date(value).toISOString().slice(0, 10) : localToday();
const formatDate = (value) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
const money = (value) =>
  `₦${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const emptyForm = () => ({
  amount: "",
  expenseDate: localToday(),
  category: CATEGORIES[0],
  description: "",
});

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingExpenseId, setDeletingExpenseId] = useState(null);

  const load = async () => {
    setError("");
    try {
      const { data } = await api.get("/expenses");
      setExpenses(data.expenses || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const years = useMemo(() => {
    const available = new Set([new Date().getFullYear()]);
    expenses.forEach((item) => {
      const year = Number(dateInputValue(item.expenseDate).slice(0, 4));
      if (Number.isFinite(year)) available.add(year);
    });
    return [...available].sort((a, b) => b - a);
  }, [expenses]);
  const yearExpenses = expenses.filter((item) =>
    dateInputValue(item.expenseDate).startsWith(`${selectedYear}-`),
  );
  const yearTotal = yearExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );
  const expenseChartItems = Object.entries(
    yearExpenses.reduce((groups, item) => {
      const category = item.category || "Other";
      groups[category] = (groups[category] || 0) + Number(item.amount || 0);
      return groups;
    }, {}),
  )
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  const visibleExpenses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return expenses.filter((item) => {
      const matchesSearch =
        !query ||
        `${item.category || ""} ${item.description || ""}`
          .toLowerCase()
          .includes(query);
      return (
        matchesSearch &&
        (categoryFilter === "all" || item.category === categoryFilter)
      );
    });
  }, [expenses, search, categoryFilter]);

  if (loading) return <PageSkeleton variant="expenses" />;

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (expense) => {
    setEditing(expense);
    setForm({
      amount: String(expense.amount ?? ""),
      expenseDate: dateInputValue(expense.expenseDate),
      category: expense.category || "Other",
      description: expense.description || "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Enter an amount greater than zero.");
      return;
    }
    if (!form.expenseDate || !form.category.trim()) {
      setFormError("Date and category are required.");
      return;
    }
    setSubmitting(true);
    const payload = {
      amount,
      expenseDate: form.expenseDate,
      category: form.category.trim(),
      description: form.description.trim(),
    };
    try {
      const { data } = editing
        ? await api.put(`/expenses/${editing._id}`, payload)
        : await api.post("/expenses", payload);
      setExpenses((current) =>
        editing
          ? current
              .map((item) => (item._id === editing._id ? data.expense : item))
              .sort((a, b) => new Date(b.expenseDate) - new Date(a.expenseDate))
          : [data.expense, ...current].sort(
              (a, b) => new Date(b.expenseDate) - new Date(a.expenseDate),
            ),
      );
      setModalOpen(false);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Could not save this expense.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (expense) => {
    if (
      !window.confirm(
        `Delete this ${money(expense.amount)} ${(expense.category || "other").toLowerCase()} expense? This will change expense reports.`,
      )
    )
      return;
    setDeletingExpenseId(expense._id);
    try {
      await api.delete(`/expenses/${expense._id}`);
      setExpenses((current) =>
        current.filter((item) => item._id !== expense._id),
      );
    } catch (err) {
      window.alert(err.response?.data?.message || "Could not delete expense.");
    } finally {
      setDeletingExpenseId(null);
    }
  };

  return (
    <div className="page-shell page-enter">
      <div className="page-header">
        <div>
          <p className="section-label">Operating costs</p>
          <h1 className="page-title mt-2">Expenses</h1>
          <p className="page-subtitle">
            Track day-to-day business costs separately from inventory purchases.
          </p>
        </div>
        <Button onClick={openNew}>Record expense</Button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <section className="mb-5" aria-label="Expense summary">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="section-label">Expense overview</p>
            <h2 className="mt-1 text-base font-semibold">Spending summary</h2>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Year
            <select
              aria-label="Select expense year"
              value={selectedYear}
              onChange={(event) => setSelectedYear(event.target.value)}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            >
              {years.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </label>
        </div>
        <div className="summary-strip grid grid-cols-2">
          <div className="summary-item"><p className="summary-label">Total expenses</p><p className="summary-value">{money(yearTotal)}</p><p className="summary-hint">Operating costs in {selectedYear}</p></div>
          <div className="summary-item"><p className="summary-label">Expense records</p><p className="summary-value">{yearExpenses.length.toLocaleString()}</p><p className="summary-hint">Recorded entries</p></div>
        </div>
      </section>

      <section className="surface-card mb-6 min-w-0 p-4 sm:p-5" aria-label="Expense categories">
        <p className="section-label">Expense breakdown</p>
        <h2 className="mt-1 text-base font-semibold">Where your money goes</h2>
        <p className="mt-1 text-[13px] text-gray-600">Spending by category for {selectedYear}.</p>
        <div className="mt-4">
          <DonutChart items={expenseChartItems} formatValue={money} />
        </div>
      </section>

      <div className="mb-4 grid grid-cols-[minmax(0,11fr)_minmax(0,9fr)] gap-2">
        <input
          type="search"
          aria-label="Search expenses"
          placeholder="Search category or description"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 py-2 text-sm"
        />
        <select
          aria-label="Filter expenses by category"
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          className="w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 py-2 text-sm"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {expenses.length === 0 ? (
        <div className="surface-card px-5 py-12 text-center">
          <h2 className="text-lg font-semibold">No expenses recorded yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            Record costs such as transport, fuel, wages, electricity, rent or
            repairs. Basic expense entry is free.
          </p>
          <Button className="mt-5" onClick={openNew}>
            Record your first expense
          </Button>
        </div>
      ) : visibleExpenses.length === 0 ? (
        <div className="surface-card px-5 py-10 text-center text-sm text-gray-500">
          No expenses match those filters.
        </div>
      ) : (
        <div className="surface-card min-w-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-sm">
              <thead className="text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleExpenses.map((expense) => (
                  <tr key={expense._id} className="border-t border-gray-100">
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                      {formatDate(expense.expenseDate)}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {expense.category}
                    </td>
                    <td className="max-w-sm px-4 py-3 text-gray-600">
                      {expense.description || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-800">
                      {money(expense.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(expense)}
                          className="inline-flex min-h-9 items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(expense)}
                          disabled={deletingExpenseId === expense._id}
                          className="inline-flex min-h-9 items-center justify-center rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-danger disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingExpenseId === expense._id && (
                            <span aria-hidden="true" className="mr-2 h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
                          )}
                          {deletingExpenseId === expense._id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit expense" : "Record expense"}
      >
        {formError && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger"
          >
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Amount (₦)"
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={(event) =>
              setForm({ ...form, amount: event.target.value })
            }
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Date"
              type="date"
              value={form.expenseDate}
              onChange={(event) =>
                setForm({ ...form, expenseDate: event.target.value })
              }
              required
            />
            <div className="flex flex-col gap-1">
              <label
                htmlFor="expense-category"
                className="text-sm font-medium text-gray-700"
              >
                Category
              </label>
              <select
                id="expense-category"
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
                className="w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 py-2 text-sm"
                required
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="expense-description"
              className="text-sm font-medium text-gray-700"
            >
              Description (optional)
            </label>
            <textarea
              id="expense-description"
              rows="3"
              maxLength="500"
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              className="w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 py-2 text-sm"
              placeholder="What was this expense for?"
            />
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button
              type="submit"
              loading={submitting}
              loadingLabel={editing ? "Saving changes..." : "Saving expense..."}
            >
              {editing ? "Save changes" : "Save expense"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Expenses;
