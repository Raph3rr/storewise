import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Loader from "../components/common/Loader.jsx";
import { buildActivityFeed } from "../utils/activity.js";

const filters = [
  { value: "all", label: "All activity" },
  { value: "sales", label: "Sales" },
  { value: "purchases", label: "Purchases" },
  { value: "expenses", label: "Expenses" },
];

const money = (value) => `₦${Number(value || 0).toLocaleString()}`;

const ActivityHistory = () => {
  const [records, setRecords] = useState({
    sales: [],
    purchases: [],
    expenses: [],
  });
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadActivity = async () => {
      const [salesResult, purchasesResult, expensesResult] =
        await Promise.allSettled([
          api.get("/sales"),
          api.get("/purchases"),
          api.get("/expenses"),
        ]);

      const next = {
        sales:
          salesResult.status === "fulfilled"
            ? salesResult.value.data.sales || []
            : [],
        purchases:
          purchasesResult.status === "fulfilled"
            ? purchasesResult.value.data.purchases || []
            : [],
        expenses:
          expensesResult.status === "fulfilled"
            ? expensesResult.value.data.expenses || []
            : [],
      };
      setRecords(next);

      const failures = [
        salesResult,
        purchasesResult,
        expensesResult,
      ].filter((result) => result.status === "rejected");
      if (failures.length === 3) {
        setError("Activity history could not be loaded. Please try again.");
      } else if (failures.length > 0) {
        setError("Some activity records could not be loaded.");
      }
      setLoading(false);
    };

    loadActivity();
  }, []);

  const activities = useMemo(
    () => buildActivityFeed(records),
    [records],
  );
  const visibleActivities =
    filter === "all"
      ? activities
      : activities.filter((activity) => activity.type === filter);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="section-label">Business records</p>
          <h1 className="page-title mt-2">Activity History</h1>
          <p className="page-subtitle">
            A chronological view of recorded sales, purchases and expenses.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="inline-flex min-h-10 items-center justify-center rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-brand"
        >
          Back to dashboard
        </Link>
      </div>

      <div className="mb-5 flex flex-wrap gap-2" aria-label="Filter activity">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            aria-pressed={filter === item.value}
            className={`rounded-md border px-3 py-2 text-sm font-medium transition ${
              filter === item.value
                ? "border-brand bg-brand text-white"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="surface-card p-6">
          <Loader label="Loading activity..." />
        </div>
      ) : visibleActivities.length === 0 ? (
        <div className="surface-card px-5 py-12 text-center">
          <h2 className="font-semibold text-gray-800">
            {filter === "all" ? "No activity recorded yet" : "No matching activity"}
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Recorded sales, purchases and expenses will appear here.
          </p>
        </div>
      ) : (
        <div className="surface-card divide-y divide-gray-100 overflow-hidden">
          {visibleActivities.map((activity) => (
            <Link
              key={activity.id}
              to={activity.to}
              className="flex flex-col gap-2 px-4 py-4 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-gray-800">
                    {activity.title}
                  </span>
                  <span className="rounded-full bg-[#E8EFF6] px-2 py-0.5 text-xs font-medium capitalize text-brand">
                    {activity.type}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm text-gray-700">
                  {activity.description}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {activity.detail} · {activity.date.toLocaleString()}
                </p>
              </div>
              <span className="shrink-0 text-sm font-semibold text-gray-800">
                {money(activity.amount)}
              </span>
            </Link>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs leading-5 text-gray-500">
        This page currently reflects records already supported by StoreWise.
        Stock adjustments, sale edits, cancellations, refunds and returns will
        appear here when those workflows are implemented.
      </p>
    </div>
  );
};

export default ActivityHistory;
