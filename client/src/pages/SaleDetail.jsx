import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api.js";
import PageSkeleton from "../components/common/PageSkeleton.jsx";

const SaleDetail = () => {
  const { id } = useParams();
  const [sale, setSale] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadSale = async () => {
      try {
        const [saleResponse, receiptResponse] = await Promise.all([
          api.get(`/sales/${id}`),
          api.get("/receipts").catch(() => null),
        ]);
        if (!active) return;
        setSale(saleResponse.data.sale);
        const matchingReceipt = receiptResponse?.data?.receipts?.find(
          (item) => {
            const saleId = item.saleId?._id || item.saleId;
            return String(saleId) === String(id);
          },
        );
        setReceipt(matchingReceipt || null);
      } catch (err) {
        if (active)
          setError(err.response?.data?.message || "Could not load sale");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadSale();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageSkeleton variant="detail" />;
  if (error) return <div className="p-6 text-danger text-sm">{error}</div>;
  if (!sale) return null;

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Link
          to="/sales"
          className="inline-flex min-h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-brand shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Back to Sales
        </Link>
        {receipt && (
          <Link
            to={`/receipt/${receipt.token}`}
            state={{ from: `/sales/${id}` }}
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-brand px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            View Receipt
          </Link>
        )}
      </div>

      <h1 className="text-xl font-semibold mb-1">Sale details</h1>
      <p className="text-sm text-gray-500 mb-6">
        {new Date(sale.createdAt).toLocaleString()} · {sale.customerName}
      </p>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Item</th>
                <th className="px-4 py-2 font-medium">Qty</th>
                <th className="px-4 py-2 font-medium">Price</th>
                <th className="px-4 py-2 font-medium">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="px-4 py-2">{item.name}</td>
                  <td className="px-4 py-2">{item.quantity}</td>
                  <td className="px-4 py-2">
                    ₦{Number(item.price).toLocaleString()}
                  </td>
                  <td className="px-4 py-2">
                    ₦{Number(item.subtotal).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 bg-gray-50 flex items-center justify-between font-semibold">
          <span>Total</span>
          <span>₦{Number(sale.total).toLocaleString()}</span>
        </div>
      </div>
      {!receipt && (
        <p className="mt-4 text-sm text-gray-500">
          There is no active receipt for this sale.
        </p>
      )}
    </div>
  );
};

export default SaleDetail;
