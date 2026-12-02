import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";
import DashboardContentSkeleton from "../components/dashboard/DashboardContentSkeleton.jsx";
import Button from "../components/common/Button.jsx";

const money = (value) => `₦${Number(value || 0).toLocaleString()}`;
const isSameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const Dashboard = () => {
  const { user } = useAuth();
  const [business, setBusiness] = useState(null);
  const [sales, setSales] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const load = async () => {
      const [businessRes, salesRes, productsRes] = await Promise.allSettled([
        api.get("/business"), api.get("/sales"), api.get("/products"),
      ]);
      let threshold = 5;
      if (businessRes.status === "fulfilled") {
        const currentBusiness = businessRes.value.data.business;
        setBusiness(currentBusiness);
        threshold = currentBusiness.lowStockThreshold ?? 5;
      }
      if (salesRes.status === "fulfilled") setSales(salesRes.value.data.sales || []);
      else setLoadError(salesRes.reason?.response?.data?.message || "Sales could not be loaded.");
      if (productsRes.status === "fulfilled") {
        setLowStockProducts((productsRes.value.data.products || []).filter((product) => product.quantity <= threshold));
      }
      setLoading(false);
    };
    load();
  }, []);

  const today = new Date();
  const todaySales = sales.filter((sale) => isSameDay(new Date(sale.createdAt), today));
  const todayTotal = todaySales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const monthTotal = sales.filter((sale) => {
    const date = new Date(sale.createdAt);
    return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  }).reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const recentSales = [...sales].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  if (loading) return <DashboardContentSkeleton />;

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="section-label">Business overview</p>
          <h1 className="page-title mt-2">{business?.name || `Welcome, ${user?.name || "there"}`}</h1>
          <p className="page-subtitle">{business?.category || "Your sales and stock, at a glance."}{business?.city ? ` · ${business.city}${business.state ? `, ${business.state}` : ""}` : ""}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/sales/new"><Button>Record a sale</Button></Link>
          <Link to="/purchases/new"><Button variant="secondary">Record a purchase</Button></Link>
        </div>
      </div>

      {!business && <div className="mb-6 flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"><span>Set up your business details to finish configuring StoreWise.</span><Link to="/onboarding" className="font-semibold underline">Finish setup</Link></div>}
      {loadError && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">{loadError}</div>}

      <section className="grid gap-4 sm:grid-cols-2" aria-label="Sales summary">
        <article className="surface-card p-5">
          <p className="text-sm text-gray-500">Sales today</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-brand-navy">{money(todayTotal)}</p>
          <p className="mt-1 text-sm text-gray-500">{todaySales.length} transaction{todaySales.length === 1 ? "" : "s"}</p>
        </article>
        <article className="surface-card p-5">
          <p className="text-sm text-gray-500">Sales this month</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-brand-navy">{money(monthTotal)}</p>
          <p className="mt-1 text-sm text-gray-500">From recorded sales this month</p>
        </article>
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-[.85fr_1.15fr]">
        <article className="surface-card p-5">
          <div className="flex items-start justify-between gap-4">
            <div><p className="section-label">Stock attention</p><h2 className="mt-2 text-lg font-semibold">Products to check</h2></div>
            <Link to="/products" className="text-sm font-medium text-brand hover:underline">View products</Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="mt-6 rounded-md bg-[#F7F9FC] px-4 py-3 text-sm text-gray-600">No products are at or below your low-stock threshold.</p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-100">
              {lowStockProducts.slice(0, 5).map((product) => (
                <li key={product._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0"><p className="truncate text-sm font-medium text-gray-800">{product.name}</p><p className="text-xs text-gray-500">{product.quantity <= 0 ? "Out of stock" : `${product.quantity} left`}</p></div>
                  <Link to={`/purchases/new?productId=${product._id}`} className="whitespace-nowrap text-sm font-medium text-brand hover:underline">Restock</Link>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="surface-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
            <div><p className="section-label">Recent activity</p><h2 className="mt-1 text-lg font-semibold">Recent sales</h2></div>
            <Link to="/sales" className="text-sm font-medium text-brand hover:underline">View all</Link>
          </div>
          {recentSales.length === 0 ? (
            <div className="px-5 py-8 text-sm text-gray-500">No sales yet. <Link to="/sales/new" className="font-medium text-brand hover:underline">Record your first sale</Link>.</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentSales.map((sale) => (
                <li key={sale._id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0"><p className="truncate text-sm font-medium text-gray-800">{sale.customerName || "Walk-in customer"}</p><p className="mt-0.5 text-xs text-gray-500">{new Date(sale.createdAt).toLocaleDateString()} · {sale.items?.length || 0} item{sale.items?.length === 1 ? "" : "s"}</p></div>
                  <span className="shrink-0 text-sm font-semibold text-gray-800">{money(sale.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className="mt-6 flex flex-col gap-4 rounded-lg border border-brand/10 bg-[#E8EFF6] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="section-label">Storefront</p><h2 className="mt-1 font-semibold">Share your products online</h2><p className="mt-1 max-w-xl text-sm text-gray-600">Storefront hosting is a paid feature. Manage your existing storefront or learn more in Storefront.</p></div>
        <Link to="/storefront"><Button variant="secondary">{business?.storefrontEnabled ? "Manage storefront" : "View storefront"}</Button></Link>
      </section>
    </div>
  );
};

export default Dashboard;
