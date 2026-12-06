import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import Loader from "../components/common/Loader.jsx";

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSales = async () => {
      try {
        const { data } = await api.get("/sales");
        setSales(data.sales);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load sales");
      } finally {
        setLoading(false);
      }
    };
    loadSales();
  }, []);

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <p className="section-label mb-2">Sales activity</p>
          <h1 className="page-title">Sales</h1>
          <p className="page-subtitle">
            Review recorded sales and their details.
          </p>
        </div>
        <Link to="/sales/new" state={{ from: "/sales" }} className="shrink-0">
          <Button>Record New Sale</Button>
        </Link>
      </header>
      {error && (
        <div
          className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
          role="alert"
        >
          {error}
        </div>
      )}
      <section aria-labelledby="sales-history-title">
        <div className="mb-3">
          <p className="section-label">History</p>
          <h2
            id="sales-history-title"
            className="mt-1 text-lg font-semibold text-ink"
          >
            Recent sales
          </h2>
        </div>
        {loading ? (
          <div className="surface-card p-6">
            <Loader label="Loading sales..." />
          </div>
        ) : sales.length === 0 && !error ? (
          <div className="surface-card px-5 py-14 text-center">
            <p className="font-medium text-gray-700">No sales recorded yet.</p>
            <p className="mt-1 text-sm text-gray-500">
              Record your first sale to see it here.
            </p>
            <Link
              to="/sales/new"
              state={{ from: "/sales" }}
              className="mt-4 inline-flex rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Record your first sale
            </Link>
          </div>
        ) : (
          <div className="surface-card overflow-hidden">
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
                    <tr key={sale._id} className="border-t border-gray-100">
                      <td className="px-5 py-4 text-gray-500">
                        {new Date(sale.createdAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-4 font-medium text-gray-800">
                        {sale.customerName}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {sale.items.length} item
                        {sale.items.length !== 1 ? "s" : ""}
                      </td>
                      <td className="px-5 py-4 font-semibold text-gray-800">
                        ₦{Number(sale.total).toLocaleString()}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/sales/${sale._id}`}
                          className="inline-flex min-h-9 items-center justify-center rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                        >
                          View
                        </Link>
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
