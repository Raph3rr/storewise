import { useEffect, useMemo, useState } from "react";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import Loader from "../components/common/Loader.jsx";

const localDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const defaultPeriod = () => {
  const today = new Date();
  return { from: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`, to: localDate(today) };
};
const formatMoney = (value) => value === null || value === undefined ? "Incomplete" : `₦${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const formatDay = (value) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value}T00:00:00.000Z`));

const MetricCard = ({ label, value, hint, highlight = false }) => (
  <article className={`dashboard-metric-card ${highlight ? "dashboard-metric-card--highlight" : ""}`}>
    <p className="dashboard-metric-label">{label}</p>
    <p className="dashboard-metric-value">{value}</p>
    <p className="dashboard-metric-hint">{hint}</p>
  </article>
);

const Analytics = () => {
  const initialPeriod = useMemo(defaultPeriod, []);
  const [from, setFrom] = useState(initialPeriod.from);
  const [to, setTo] = useState(initialPeriod.to);
  const [requestedPeriod, setRequestedPeriod] = useState(initialPeriod);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState("");
  const [rangeError, setRangeError] = useState("");
  const timeZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      setReport(null);
      try {
        const params = new URLSearchParams({ from: requestedPeriod.from, to: requestedPeriod.to, timeZone });
        const { data } = await api.get(`/analytics?${params.toString()}`);
        if (!active) return;
        setReport(data.report);
        setLocked(false);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 403 && err.response?.data?.code === "PREMIUM_REQUIRED") {
          setLocked(true);
          setReport(null);
        } else {
          setError(err.response?.data?.message || "Could not load analytics for this period.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [requestedPeriod, timeZone]);

  const handleRangeSubmit = (event) => {
    event.preventDefault();
    setRangeError("");
    if (!from || !to || from > to) {
      setRangeError("Choose a valid start date on or before the end date.");
      return;
    }
    const span = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000 + 1;
    if (span > 366) {
      setRangeError("Choose a date range of no more than 366 days.");
      return;
    }
    setRequestedPeriod({ from, to });
  };

  const maxExpense = Math.max(1, ...(report?.expenseBreakdown || []).map((item) => item.amount));

  return (
    <div className="page-shell">
      <div className="page-header">
        <div><p className="section-label">Premium insights</p><h1 className="page-title mt-2">Analytics</h1><p className="page-subtitle">Understand sales, inventory costs and operating expenses over a selected period.</p></div>
      </div>

      {loading && <Loader label="Loading analytics..." />}
      {!loading && locked && (
        <section className="surface-card p-5 sm:p-6" aria-labelledby="premium-analytics-title">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-light text-brand-dark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>
            </span>
            <div><h2 id="premium-analytics-title" className="text-lg font-semibold">Analytics is part of Premium</h2><p className="mt-1 max-w-2xl text-sm text-gray-600">Premium brings date-range sales and purchase trends, weighted-average cost of goods sold, gross and net profit, expense analysis, product performance and stock insights. Basic expense entry and the normal purchase-to-sale workflow remain available on Free.</p></div>
          </div>
          <div className="relative mt-5 overflow-hidden rounded-lg border border-gray-200 bg-[#F7F9FC] p-4 sm:p-5">
            <div aria-hidden="true" className="pointer-events-none select-none blur-[3px] opacity-70">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="dashboard-metric-card"><p className="dashboard-metric-label">Revenue</p><p className="dashboard-metric-value">—</p></div><div className="dashboard-metric-card"><p className="dashboard-metric-label">Cost of goods sold</p><p className="dashboard-metric-value">—</p></div><div className="dashboard-metric-card"><p className="dashboard-metric-label">Gross profit</p><p className="dashboard-metric-value">—</p></div><div className="dashboard-metric-card"><p className="dashboard-metric-label">Net profit</p><p className="dashboard-metric-value">—</p></div></div>
              <div className="mt-3 h-24 rounded-md border border-gray-200 bg-white" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <p className="max-w-md rounded-md border border-gray-200 bg-white px-4 py-3 text-center text-sm font-medium text-gray-700 shadow-sm">Premium access is required to view business financial data. Plan pricing and billing will be configured in Settings.</p>
            </div>
          </div>
        </section>
      )}
      {!loading && error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">{error}</div>}

      {!loading && report && (
        <>
          <form onSubmit={handleRangeSubmit} className="surface-card mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1"><label htmlFor="analytics-from" className="text-xs font-semibold text-gray-600">From</label><input id="analytics-from" type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm" /></div>
              <div className="flex flex-col gap-1"><label htmlFor="analytics-to" className="text-xs font-semibold text-gray-600">To</label><input id="analytics-to" type="date" value={to} min={from} max={localDate(new Date())} onChange={(event) => setTo(event.target.value)} className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm" /></div>
            </div>
            <Button type="submit" disabled={loading}>Update report</Button>
          </form>
          {rangeError && <div role="alert" className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">{rangeError}</div>}
          {error && <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">{error}</div>}

          {!report.cogsCoverage.complete && <div role="status" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Cost history is incomplete for {report.cogsCoverage.unknownLines} sale line{report.cogsCoverage.unknownLines === 1 ? "" : "s"} ({report.cogsCoverage.unknownUnits} unit{report.cogsCoverage.unknownUnits === 1 ? "" : "s"}). COGS, gross profit and net profit are withheld rather than estimated from current product costs. New sales capture weighted-average cost when it is known.</div>}

          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5" aria-label="Financial summary">
            <MetricCard label="Sales revenue" value={formatMoney(report.metrics.revenue)} hint={`${report.metrics.salesCount} recorded sale${report.metrics.salesCount === 1 ? "" : "s"}`} highlight />
            <MetricCard label="Cost of goods sold" value={formatMoney(report.metrics.cogs)} hint="Weighted-average cost at sale" />
            <MetricCard label="Gross profit" value={formatMoney(report.metrics.grossProfit)} hint="Revenue less COGS" />
            <MetricCard label="Operating expenses" value={formatMoney(report.metrics.expenses)} hint={`${report.metrics.expensesCount} expense record${report.metrics.expensesCount === 1 ? "" : "s"}`} />
            <MetricCard label="Net profit / loss" value={formatMoney(report.metrics.netProfit)} hint="Gross profit less expenses" />
          </section>
          <div className="mt-3 rounded-md bg-[#E8EFF6] px-4 py-3 text-sm text-gray-700"><span className="font-semibold">Inventory purchases:</span> {formatMoney(report.metrics.purchaseSpend)} across {report.metrics.purchasesCount} purchase record{report.metrics.purchasesCount === 1 ? "" : "s"}. Purchase spend is shown separately and is not subtracted as COGS.</div>

          <section className="mt-5 grid gap-5 lg:grid-cols-2">
            <article className="surface-card overflow-hidden">
              <div className="border-b border-gray-100 px-5 py-4"><p className="section-label">Time series</p><h2 className="mt-1 text-base font-semibold">Sales, purchases and expenses</h2><p className="mt-1 text-xs text-gray-500">Sales follow your device time zone; purchase and expense dates use the date recorded.</p></div>
              <div className="max-h-[420px] overflow-auto"><table className="w-full text-sm"><thead className="sticky top-0 bg-gray-50 text-left"><tr><th className="px-4 py-3 font-medium">Date</th><th className="px-4 py-3 font-medium">Sales</th><th className="px-4 py-3 font-medium">Purchases</th><th className="px-4 py-3 font-medium">Expenses</th></tr></thead><tbody>{[...report.trends].reverse().map((item) => <tr key={item.date} className="border-t border-gray-100"><td className="whitespace-nowrap px-4 py-3 text-gray-600">{formatDay(item.date)}</td><td className="whitespace-nowrap px-4 py-3 font-medium">{formatMoney(item.revenue)}</td><td className="whitespace-nowrap px-4 py-3 text-gray-600">{formatMoney(item.purchaseSpend)}</td><td className="whitespace-nowrap px-4 py-3 text-gray-600">{formatMoney(item.expenses)}</td></tr>)}</tbody></table></div>
            </article>

            <div className="grid gap-5">
              <article className="surface-card p-5">
                <p className="section-label">Expense analysis</p><h2 className="mt-1 text-base font-semibold">Spend by category</h2>
                {report.expenseBreakdown.length === 0 ? <p className="mt-4 text-sm text-gray-500">No expenses were recorded in this period.</p> : <ul className="mt-4 space-y-4">{report.expenseBreakdown.map((item) => <li key={item.category}><div className="mb-1 flex items-center justify-between gap-3 text-sm"><span className="font-medium text-gray-700">{item.category}</span><span className="font-semibold text-gray-800">{formatMoney(item.amount)}</span></div><div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(2, (item.amount / maxExpense) * 100)}%` }} /></div></li>)}</ul>}
              </article>

              <article className="surface-card p-5">
                <p className="section-label">Product performance</p><h2 className="mt-1 text-base font-semibold">Top products by sales</h2>
                {report.topProducts.length === 0 ? <p className="mt-4 text-sm text-gray-500">No product sales were recorded in this period.</p> : <div className="mt-3 divide-y divide-gray-100">{report.topProducts.map((item) => <div key={item.productId || item.name} className="flex items-center justify-between gap-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-gray-800">{item.name}</p><p className="text-xs text-gray-500">{item.quantitySold} unit{item.quantitySold === 1 ? "" : "s"} sold</p></div><p className="shrink-0 text-sm font-semibold text-gray-800">{formatMoney(item.revenue)}</p></div>)}</div>}
              </article>

              <article className="surface-card p-5">
                <p className="section-label">Current inventory</p><h2 className="mt-1 text-base font-semibold">Stock snapshot</h2>
                <div className="mt-4 grid grid-cols-3 gap-3"><div><p className="text-xs text-gray-500">Products</p><p className="mt-1 text-lg font-semibold">{report.stock.productCount}</p></div><div><p className="text-xs text-gray-500">Low stock</p><p className="mt-1 text-lg font-semibold">{report.stock.lowStockCount}</p></div><div><p className="text-xs text-gray-500">Out of stock</p><p className="mt-1 text-lg font-semibold">{report.stock.outOfStockCount}</p></div></div>
                <p className="mt-2 text-xs text-gray-500">Current stock position, not a historical stock balance.</p>
              </article>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default Analytics;
