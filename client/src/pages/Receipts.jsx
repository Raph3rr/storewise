import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Loader from "../components/common/Loader.jsx";

const Receipts = () => {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/receipts");
        setReceipts(data.receipts);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load receipts");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const copyLink = async (receipt) => {
    const url = `${window.location.origin}/receipt/${receipt.token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(receipt._id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.alert("Could not copy the receipt link. Please try again.");
    }
  };

  const deleteReceipt = async (receipt) => {
    if (
      !window.confirm(
        "Revoke this receipt? Its shareable link will stop working. The underlying sale and product stock will remain unchanged.",
      )
    )
      return;
    setDeletingId(receipt._id);
    try {
      await api.delete(`/receipts/${receipt._id}`);
      setReceipts((previous) =>
        previous.filter((item) => item._id !== receipt._id),
      );
    } catch (err) {
      window.alert(err.response?.data?.message || "Could not revoke receipt");
    } finally {
      setDeletingId(null);
    }
  };

  const actionClass =
    "inline-flex min-h-9 items-center justify-center rounded-md border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <p className="section-label mb-2">Customer documents</p>
          <h1 className="page-title">Receipts</h1>
          <p className="page-subtitle">
            View receipts and manage the links shared with customers.
          </p>
        </div>
      </header>
      {error && (
        <div
          className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
          role="alert"
        >
          {error}
        </div>
      )}
      <section aria-labelledby="receipts-list-title">
        <div className="mb-3">
          <p className="section-label">Receipt records</p>
          <h2
            id="receipts-list-title"
            className="mt-1 text-lg font-semibold text-ink"
          >
            All receipts
          </h2>
        </div>
        {loading ? (
          <div className="surface-card p-6">
            <Loader label="Loading receipts..." />
          </div>
        ) : receipts.length === 0 ? (
          <div className="surface-card px-5 py-14 text-center">
            <p className="font-medium text-gray-700">No receipts yet.</p>
            <p className="mt-1 text-sm text-gray-500">
              Receipts are created automatically whenever you record a sale.
            </p>
          </div>
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-sm">
                <thead className="text-left">
                  <tr>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Total</th>
                    <th className="px-5 py-3 text-center font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {receipts.map((receipt) => (
                    <tr key={receipt._id} className="border-t border-gray-100">
                      <td className="px-5 py-4 text-gray-500">
                        {new Date(receipt.createdAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-4 font-medium text-gray-800">
                        {receipt.saleId?.customerName || "—"}
                      </td>
                      <td className="px-5 py-4 font-semibold text-gray-800">
                        ₦{Number(receipt.saleId?.total || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Link
                            to={`/receipt/${receipt.token}`}
                            state={{ from: "/receipts" }}
                            className={`${actionClass} border-gray-200 bg-white text-brand focus-visible:outline-brand`}
                          >
                            View receipt
                          </Link>
                          <button
                            type="button"
                            onClick={() => copyLink(receipt)}
                            className={`${actionClass} border-gray-200 bg-white text-gray-700 focus-visible:outline-brand`}
                          >
                            {copiedId === receipt._id ? "Copied!" : "Copy link"}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteReceipt(receipt)}
                            disabled={deletingId === receipt._id}
                            className={`${actionClass} border-red-200 bg-white text-danger focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-60`}
                          >
                            {deletingId === receipt._id
                              ? "Revoking..."
                              : "Delete"}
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

export default Receipts;
