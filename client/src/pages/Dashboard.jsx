import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";
import DashboardContentSkeleton from "../components/dashboard/DashboardContentSkeleton.jsx";
import Button from "../components/common/Button.jsx";
import { buildActivityFeed } from "../utils/activity.js";
import BarChart from "../components/charts/BarChart.jsx";
import RevealOnScroll from "../components/common/RevealOnScroll.jsx";

const money = (value) => `₦${Number(value || 0).toLocaleString()}`;
const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const buildRecentSalesTrend = (sales) => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const daySales = sales.filter((sale) =>
      isSameDay(new Date(sale.createdAt), date),
    );
    return {
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      value: daySales.reduce((sum, sale) => sum + Number(sale.total || 0), 0),
    };
  });
};

const Dashboard = () => {
  const { user } = useAuth();
  const [business, setBusiness] = useState(null);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const load = async () => {
      const [
        businessRes,
        salesRes,
        productsRes,
        purchasesRes,
        expensesRes,
      ] = await Promise.allSettled([
        api.get("/business"),
        api.get("/sales"),
        api.get("/products"),
        api.get("/purchases"),
        api.get("/expenses"),
      ]);
      let threshold = 5;
      if (businessRes.status === "fulfilled") {
        const currentBusiness = businessRes.value.data.business;
        setBusiness(currentBusiness);
        threshold = currentBusiness.lowStockThreshold ?? 5;
      }
      if (salesRes.status === "fulfilled")
        setSales(salesRes.value.data.sales || []);
      else
        setLoadError(
          salesRes.reason?.response?.data?.message ||
            "Sales could not be loaded.",
        );
      if (purchasesRes.status === "fulfilled")
        setPurchases(purchasesRes.value.data.purchases || []);
      if (expensesRes.status === "fulfilled")
        setExpenses(expensesRes.value.data.expenses || []);
      if (productsRes.status === "fulfilled") {
        setLowStockProducts(
          (productsRes.value.data.products || []).filter(
            (product) => product.quantity <= threshold,
          ),
        );
      }
      setLoading(false);
    };
    load();
  }, []);

  const today = new Date();
  const todaySales = sales.filter((sale) =>
    isSameDay(new Date(sale.createdAt), today),
  );
  const todayTotal = todaySales.reduce(
    (sum, sale) => sum + Number(sale.total || 0),
    0,
  );
  const monthTotal = sales
    .filter((sale) => {
      const date = new Date(sale.createdAt);
      return (
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      );
    })
    .reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const recentActivities = buildActivityFeed({
    sales,
    purchases,
    expenses,
  }).slice(0, 5);
  const salesTrend = useMemo(() => buildRecentSalesTrend(sales), [sales]);

  if (loading) return <DashboardContentSkeleton />;

  return (
    <div className="page-shell page-enter">
      <div className="page-header">
        <div>
          <p className="section-label">Business overview</p>
          <h1 className="page-title mt-2">
            {business?.name || `Welcome, ${user?.name || "there"}`}
          </h1>
          <p className="page-subtitle">
            {business?.category || "Your sales and stock, at a glance."}
            {business?.city
              ? ` · ${business.city}${business.state ? `, ${business.state}` : ""}`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/sales/new" state={{ from: "/dashboard" }}>
            <Button>Record a sale</Button>
          </Link>
          <Link to="/purchases/new" state={{ from: "/dashboard" }}>
            <Button variant="secondary">Record a purchase</Button>
          </Link>
        </div>
      </div>

      {!business && (
        <div className="mb-6 flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Set up your business details to finish configuring StoreWise.
          </span>
          <Link to="/onboarding" className="font-semibold underline">
            Finish setup
          </Link>
        </div>
      )}
      {loadError && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
        >
          {loadError}
        </div>
      )}

      <RevealOnScroll as="section" className="dashboard-metric-grid" aria-label="Sales summary">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <article className="dashboard-metric-card dashboard-metric-card--highlight">
          <p className="dashboard-metric-label">Sales today</p>
          <p className="dashboard-metric-value">{money(todayTotal)}</p>
          <p className="dashboard-metric-hint">
            {todaySales.length} transaction{todaySales.length === 1 ? "" : "s"}
          </p>
        </article>
        <article className="dashboard-metric-card">
          <p className="dashboard-metric-label">Sales this month</p>
          <p className="dashboard-metric-value">{money(monthTotal)}</p>
          <p className="dashboard-metric-hint">
            From recorded sales this month
          </p>
        </article>
        </div>
      </RevealOnScroll>

      <RevealOnScroll className="mt-5">
        <article className="surface-card min-w-0 p-4 sm:p-5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <p className="section-label">Sales performance</p>
              <h2 className="mt-1 text-base font-semibold">Last 7 days</h2>
              <p className="mt-1 text-xs text-gray-500">A quick view of your recent sales activity</p>
            </div>
            <Link to="/sales" className="shrink-0 text-sm font-medium text-brand hover:underline">View sales</Link>
          </div>
          <BarChart
            data={salesTrend}
            compact
            valueLabel="Sales revenue"
            ariaLabel="Sales revenue over the last seven days"
            emptyMessage="No sales have been recorded in the last seven days."
            formatValue={(value) => `₦${new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(Number(value) || 0)}`}
          />
        </article>
      </RevealOnScroll>

      <RevealOnScroll as="section" className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <article className="surface-card h-full overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
            <div>
              <p className="section-label">Recent activity</p>
              <h2 className="mt-1 text-lg font-semibold">Business activity</h2>
            </div>
            <Link
              to="/activity"
              className="text-sm font-medium text-brand hover:underline"
            >
              View all
            </Link>
          </div>
          {recentActivities.length === 0 ? (
            <div className="px-5 py-8 text-sm text-gray-500">
              No activity recorded yet.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentActivities.map((activity) => (
                <li key={activity.id}>
                  <Link
                    to={activity.to}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {activity.title} · {activity.description}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {activity.date.toLocaleDateString()} · {activity.detail}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-gray-800">
                      {money(activity.amount)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>

        <div className="grid gap-5 lg:grid-rows-2">
          <article className="surface-card h-full p-4 sm:p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="section-label">Stock attention</p>
                <h2 className="mt-1 text-base font-semibold">
                  Products to check
                </h2>
              </div>
              <Link
                to="/products"
                className="text-sm font-medium text-brand hover:underline"
              >
                View products
              </Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="mt-3 rounded-md bg-[#F7F9FC] px-3 py-2.5 text-sm text-gray-600">
                No products are at or below your low-stock threshold.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-gray-100">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <li
                    key={product._id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {product.quantity <= 0
                          ? "Out of stock"
                          : `${product.quantity} left`}
                      </p>
                    </div>
                    <Link
                      to={`/purchases/new?productId=${product._id}`}
                      state={{ from: "/dashboard" }}
                      className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-brand-light px-3 py-1.5 text-xs font-semibold text-brand-dark transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      Restock
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </article>

          <article className="surface-card flex h-full flex-col justify-between gap-4 border-brand/10 bg-[#E8EFF6] p-4 sm:p-5">
            <div>
              <p className="section-label">Storefront</p>
              <h2 className="mt-1 font-semibold">Share your products online</h2>
              <p className="mt-1 text-sm text-gray-600">
                Storefront hosting is a paid feature. Manage your existing
                storefront or learn more in Storefront.
              </p>
            </div>
            <Link to="/storefront" className="self-start">
              <Button variant="secondary">
                {business?.storefrontEnabled
                  ? "Manage storefront"
                  : "View storefront"}
              </Button>
            </Link>
          </article>
        </div>
      </RevealOnScroll>
    </div>
  );
};

export default Dashboard;
