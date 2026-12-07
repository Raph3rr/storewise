import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import PageSkeleton from "../components/common/PageSkeleton.jsx";
import BarChart from "../components/charts/BarChart.jsx";

const money = (value) => `₦${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));

  useEffect(() => {
    const loadSales = async () => {
      try {
        const { data } = await api.get("/sales");
        setSales(data.sales || []);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load sales");
      } finally {
        setLoading(false);
      }
    };
    loadSales();
  }, []);

  const years = useMemo(() => {
    const available = new Set([new Date().getFullYear()]);
    sales.forEach((sale) => {
      const date = new Date(sale.createdAt);
      if (!Number.isNaN(date.getTime())) available.add(date.getFullYear());
    });
    return [...available].sort((a, b) => b - a);
  }, [sales]);

  const yearSales = useMemo(
    () => sales.filter((sale) => new Date(sale.createdAt).getFullYear() === Number(selectedYear)),
    [sales, selectedYear],
  );
  const revenue = yearSales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const average = yearSales.length ? revenue / yearSales.length : 0;
  const monthlyData = MONTHS.map((label, month) => ({
    label,
    value: yearSales
      .filter((sale) => new Date(sale.createdAt).getMonth() === month)
      .reduce((sum, sale) => sum + Number(sale.total || 0), 0),
  }));

  if (loading) return <PageSkeleton variant="sales" />;

  return (
    <div className="page-shell page-enter">
      <header className="page-header">
        <div>
          <p className="section-label mb-2">Sales activity</p>
          <h1 className="page-title">Sales</h1>
          <p className="page-subtitle">Review sales performance, recorded transactions and their details.</p>
        </div>
        <Link to="/sales/new" state={{ from: "/sales" }} className="shrink-0">
          <Button>Record New Sale</Button>
        </Link>
      </header>

      {error && (
        <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger" role="alert">
          {error}
        </div>
      )}

      <section className="mb-5" aria-label="Sales summary">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="section-label">Sales overview</p>
            <h2 className="mt-1 text-base font-semibold">Performance summary</h2>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Year
            <select
              aria-label="Select sales year"
              value={selectedYear}
              onChange={(event) => setSelectedYear(event.target.value)}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            >
              {years.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </label>
        </div>
        <div className="summary-strip grid grid-cols-2 sm:grid-cols-3">
          <div className="summary-item"><p className="summary-label">Total sales revenue</p><p className="summary-value">{money(revenue)}</p><p className="summary-hint">Recorded in {selectedYear}</p></div>
          <div className="summary-item"><p className="summary-label">Transactions</p><p className="summary-value">{yearSales.length.toLocaleString()}</p><p className="summary-hint">Sales recorded</p></div>
          <div className="summary-item"><p className="summary-label">Average transaction</p><p className="summary-value">{money(average)}</p><p className="summary-hint">Average per sale</p></div>
        </div>
      </section>

      <section className="surface-card mb-6 min-w-0 p-4 sm:p-5" aria-label="Sales trend">
        <p className="section-label">Sales trend</p>
        <h2 className="mt-1 text-base font-semibold">Monthly sales revenue</h2>
        <p className="mt-1 text-xs text-gray-500">Compare how much your business generated each month in {selectedYear}.</p>
        <div className="mt-4">
          <BarChart
            data={monthlyData}
            ariaLabel={`Monthly sales revenue for ${selectedYear}`}
            valueLabel="Sales revenue"
            emptyMessage={`No sales were recorded in ${selectedYear}.`}
            formatValue={money}
          />
        </div>
      </section>

      <section aria-labelledby="sales-history-title">
        <div className="mb-3">
          <p className="section-label">History</p>
          <h2 id="sales-history-title" className="mt-1 text-lg font-semibold text-ink">Recent sales</h2>
        </div>
        {sales.length === 0 ? (
          <div className="surface-card px-5 py-14 text-center">
            <p className="font-medium text-gray-700">No sales recorded yet.</p>
            <p className="mt-1 text-sm text-gray-500">Record your first sale to see it here.</p>
            <Link to="/sales/new" state={{ from: "/sales" }} className="mt-4 inline-flex rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              Record your first sale
            </Link>
          </div>
        ) : (
          <div className="surface-card min-w-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-sm">
                <thead className="text-left">
                  <tr>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Items</th>
                    <th className="px-5 py-3 font-medium">Total</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale._id} className="border-t border-gray-200">
                      <td className="px-5 py-4 text-gray-500">{new Date(sale.createdAt).toLocaleString()}</td>
                      <td className="px-5 py-4 font-medium text-gray-800">{sale.customerName}</td>
                      <td className="px-5 py-4 text-gray-600">{sale.items.length} item{sale.items.length !== 1 ? "s" : ""}</td>
                      <td className="px-5 py-4 font-semibold text-gray-800">{money(sale.total)}</td>
                      <td className="px-5 py-4 text-right">
                        <Link to={`/sales/${sale._id}`} className="inline-flex min-h-9 items-center justify-center rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Sales;
