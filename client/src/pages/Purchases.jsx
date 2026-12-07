import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import PageSkeleton from "../components/common/PageSkeleton.jsx";
import BarChart from "../components/charts/BarChart.jsx";
import RevealOnScroll from "../components/common/RevealOnScroll.jsx";

const money = (value) => `₦${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const purchaseDate = (purchase) => new Date(purchase.purchasedAt || purchase.createdAt);

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));

  useEffect(() => {
    api
      .get("/purchases")
      .then(({ data }) => setPurchases(data.purchases || []))
      .catch((err) => setError(err.response?.data?.message || "Could not load purchase history."))
      .finally(() => setLoading(false));
  }, []);

  const years = useMemo(() => {
    const available = new Set([new Date().getFullYear()]);
    purchases.forEach((purchase) => {
      const date = purchaseDate(purchase);
      if (!Number.isNaN(date.getTime())) available.add(date.getFullYear());
    });
    return [...available].sort((a, b) => b - a);
  }, [purchases]);

  const yearPurchases = useMemo(
    () => purchases.filter((purchase) => purchaseDate(purchase).getFullYear() === Number(selectedYear)),
    [purchases, selectedYear],
  );
  const totalSpend = yearPurchases.reduce((sum, purchase) => sum + Number(purchase.totalCost || 0), 0);
  const totalItems = yearPurchases.reduce((sum, purchase) => sum + Number(purchase.quantity || 0), 0);
  const monthlyData = MONTHS.map((label, month) => ({
    label,
    value: yearPurchases
      .filter((purchase) => purchaseDate(purchase).getMonth() === month)
      .reduce((sum, purchase) => sum + Number(purchase.totalCost || 0), 0),
  }));

  const visiblePurchases = useMemo(() => {
    const query = search.trim().toLowerCase();
    return purchases.filter((purchase) =>
      `${purchase.productName || ""} ${purchase.supplier || ""}`.toLowerCase().includes(query),
    );
  }, [purchases, search]);

  if (loading) return <PageSkeleton variant="purchases" />;

  return (
    <div className="page-shell page-enter">
      <div className="page-header">
        <div>
          <p className="section-label">Inventory movement</p>
          <h1 className="page-title mt-2">Purchases</h1>
          <p className="page-subtitle">Record stock you buy and review purchase costs over time.</p>
        </div>
        <Link to="/purchases/new" state={{ from: "/purchases" }}><Button>Record purchase</Button></Link>
      </div>

      {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">{error}</div>}

      <RevealOnScroll as="section" className="mb-5" aria-label="Purchase summary">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="section-label">Purchase overview</p>
            <h2 className="mt-1 text-base font-semibold">Stock acquisition summary</h2>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Year
            <select aria-label="Select purchase year" value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)} className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm">
              {years.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </label>
        </div>
        <div className="summary-strip grid grid-cols-2 sm:grid-cols-3">
          <div className="summary-item"><p className="summary-label">Total purchase spending</p><p className="summary-value">{money(totalSpend)}</p><p className="summary-hint">Money spent acquiring stock</p></div>
          <div className="summary-item"><p className="summary-label">Number of purchases</p><p className="summary-value">{yearPurchases.length.toLocaleString()}</p><p className="summary-hint">Purchase records</p></div>
          <div className="summary-item"><p className="summary-label">Items purchased</p><p className="summary-value">{totalItems.toLocaleString()}</p><p className="summary-hint">Units acquired</p></div>
        </div>
      </RevealOnScroll>

      <RevealOnScroll>
      <section className="surface-card mb-6 min-w-0 p-4 sm:p-5" aria-label="Purchase spending trend">
        <p className="section-label">Purchase trend</p>
        <h2 className="mt-1 text-base font-semibold">Monthly purchase spending</h2>
        <p className="mt-1 text-xs text-gray-500">See how much you spent acquiring inventory each month in {selectedYear}.</p>
        <div className="mt-4">
          <BarChart data={monthlyData} ariaLabel={`Monthly purchase spending for ${selectedYear}`} valueLabel="Purchase spending" emptyMessage={`No purchases were recorded in ${selectedYear}.`} formatValue={money} color="#527FA5" />
        </div>
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <div className="mb-4">
        <input type="search" aria-label="Search purchases" placeholder="Search by product or supplier" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full max-w-md rounded-md border border-gray-300 bg-white px-3 py-2 text-sm" />
      </div>
      {purchases.length === 0 ? (
        <div className="surface-card px-5 py-12 text-center">
          <h2 className="text-lg font-semibold">No purchases recorded yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">Record a purchase to add a new product or increase stock for an existing one.</p>
          <Link to="/purchases/new" state={{ from: "/purchases" }} className="mt-5 inline-flex"><Button>Record a purchase</Button></Link>
        </div>
      ) : visiblePurchases.length === 0 ? (
        <div className="surface-card px-5 py-10 text-center text-sm text-gray-500">No purchases match that search.</div>
      ) : (
        <div className="surface-card min-w-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Quantity</th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">Unit cost</th>
                  <th className="px-4 py-3 font-medium">Total cost</th>
                  <th className="px-4 py-3 font-medium">Supplier / notes</th>
                </tr>
              </thead>
              <tbody>
                {visiblePurchases.map((purchase) => (
                  <tr key={purchase._id} className="border-t border-gray-100">
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">{purchaseDate(purchase).toLocaleDateString()}</td>
                    <td className="min-w-40 px-4 py-3 font-medium text-gray-800">{purchase.productName}</td>
                    <td className="px-4 py-3">{purchase.quantity}</td>
                    <td className="whitespace-nowrap px-4 py-3">{money(purchase.unitCost)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium">{money(purchase.totalCost)}</td>
                    <td className="max-w-xs px-4 py-3 text-gray-600">{purchase.supplier || purchase.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </RevealOnScroll>
    </div>
  );
};

export default Purchases;
