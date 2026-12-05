import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import Loader from "../components/common/Loader.jsx";

const StatusBadge = ({ invoice }) => {
  const isOverdue =
    invoice.status === "unpaid" && new Date(invoice.dueDate) < new Date();
  if (invoice.status === "paid")
    return (
      <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-success">
        Paid
      </span>
    );
  if (isOverdue)
    return (
      <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-danger">
        Overdue
      </span>
    );
  return (
    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
      Unpaid
    </span>
  );
};

const Invoices = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [markingId, setMarkingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/invoices");
      setInvoices(data.invoices);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load invoices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Marks the invoice paid, then hands off to New Sale pre-filled with the same
  // items — so the actual stock-affecting sale still needs a manual confirm,
  // but you never have to retype what was on the invoice.
  const handleMarkPaid = async (id) => {
    setMarkingId(id);
    try {
      const invoice = invoices.find((item) => item._id === id);
      const stockLines = (invoice?.items || []).filter(
        (item) => item.productId,
      );
      if (stockLines.length > 0) {
        const { data } = await api.get("/products");
        const products = data.products || [];
        const blocked = stockLines.filter((line) => {
          const product = products.find((item) => item._id === line.productId);
          return (
            !product ||
            typeof product.price !== "number" ||
            !Number.isFinite(product.price) ||
            product.price < 0 ||
            product.quantity < line.quantity
          );
        });
        if (blocked.length > 0) {
          alert(
            `This invoice cannot be converted into a sale yet. Add stock and set a valid selling price for: ${blocked.map((item) => item.name).join(", ")}. The invoice remains unpaid.`,
          );
          setMarkingId(null);
          return;
        }
      }
      await api.post(`/invoices/${id}/payment`);
      navigate(`/sales/new?fromInvoice=${id}`, {
        state: { from: "/invoices" },
      });
    } catch (err) {
      alert(err.response?.data?.message || "Could not update invoice");
      setMarkingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this invoice? This cannot be undone.")) return;
    try {
      await api.delete(`/invoices/${id}`);
      setInvoices((prev) => prev.filter((inv) => inv._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete invoice");
    }
  };

  const actionClass =
    "inline-flex min-h-9 items-center justify-center rounded-md border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <p className="section-label mb-2">Customer documents</p>
          <h1 className="page-title">Invoices</h1>
          <p className="page-subtitle">
            Create, track, and convert customer invoices into recorded sales.
          </p>
        </div>
        <Link to="/invoices/new" className="shrink-0">
          <Button>+ New Invoice</Button>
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
      <section aria-labelledby="invoices-list-title">
        <div className="mb-3">
          <p className="section-label">Invoice records</p>
          <h2
            id="invoices-list-title"
            className="mt-1 text-lg font-semibold text-ink"
          >
            All invoices
          </h2>
        </div>
        {loading ? (
          <div className="surface-card p-6">
            <Loader label="Loading invoices..." />
          </div>
        ) : invoices.length === 0 && !error ? (
          <div className="surface-card px-5 py-14 text-center">
            <p className="font-medium text-gray-700">No invoices yet.</p>
            <p className="mt-1 text-sm text-gray-500">
              Create an invoice to keep track of customer payments.
            </p>
            <Link
              to="/invoices/new"
              className="mt-4 inline-flex rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Create your first invoice
            </Link>
          </div>
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-sm">
                <thead className="text-left">
                  <tr>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Due date</th>
                    <th className="px-5 py-3 font-medium">Total</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-center font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice._id} className="border-t border-gray-100">
                      <td className="px-5 py-4 font-medium text-gray-800">
                        {invoice.customerName}
                      </td>
                      <td className="px-5 py-4 text-gray-500">
                        {new Date(invoice.dueDate).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4 font-semibold text-gray-800">
                        ₦{Number(invoice.total).toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge invoice={invoice} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Link
                            to={`/invoice/${invoice.token}`}
                            state={{ from: "/invoices" }}
                            className={`${actionClass} border-gray-200 bg-white text-brand focus-visible:outline-brand`}
                          >
                            View
                          </Link>
                          {invoice.status !== "paid" ? (
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(invoice._id)}
                              disabled={markingId === invoice._id}
                              className={`${actionClass} border-brand bg-brand text-white hover:bg-brand-dark focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60`}
                            >
                              {markingId === invoice._id
                                ? "Saving..."
                                : "Mark Paid & Prepare Sale"}
                            </button>
                          ) : (
                            <span className="inline-flex min-h-9 items-center px-2 text-xs text-gray-500">
                              Recorded separately
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(invoice._id)}
                            className={`${actionClass} border-red-200 bg-white text-danger focus-visible:outline-red-500`}
                          >
                            Delete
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
      </section>
    </div>
  );
};

export default Invoices;
