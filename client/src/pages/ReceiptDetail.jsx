import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import PageSkeleton from "../components/common/PageSkeleton.jsx";

const ReceiptDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data } = await api.get(`/receipts/${id}`);
        if (active) setReceipt(data.receipt);
      } catch (err) {
        if (active)
          setError(err.response?.data?.message || "Could not load receipt");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleCopy = async (publicUrl) => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.alert("Could not copy the receipt link. Please try again.");
    }
  };

  if (loading) return <PageSkeleton variant="detail" />;
  if (error) return <div className="p-6 text-danger text-sm">{error}</div>;
  if (!receipt) return null;

  const publicUrl = `${window.location.origin}/receipt/${receipt.token}`;
  const sale = receipt.saleId;

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-5">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate(location.state?.from || "/receipts")}
        >
          Back
        </Button>
      </div>

      <h1 className="text-xl font-semibold mb-1">Receipt link</h1>
      <p className="text-sm text-gray-500 mb-4">
        {new Date(sale.createdAt).toLocaleString()} · {sale.customerName}
      </p>

      <div className="bg-brand-light border border-brand/30 rounded-md p-4 mb-6">
        <p className="text-sm text-brand-navy mb-2">
          Share this link with your customer:
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            readOnly
            value={publicUrl}
            className="min-w-0 flex-1 text-sm bg-white border border-brand/30 rounded px-2 py-2 text-gray-600"
            onFocus={(e) => e.target.select()}
          />
          <Button
            type="button"
            onClick={() => handleCopy(publicUrl)}
            className="shrink-0"
          >
            {copied ? "Copied!" : "Copy link"}
          </Button>
        </div>
        <Link
          to={`/receipt/${receipt.token}`}
          state={{ from: `/receipts/${id}` }}
          className="text-sm text-brand-dark hover:underline mt-3 inline-block"
        >
          Open receipt preview
        </Link>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Item</th>
                <th className="px-4 py-2 font-medium">Qty</th>
                <th className="px-4 py-2 font-medium">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="px-4 py-2">{item.name}</td>
                  <td className="px-4 py-2">{item.quantity}</td>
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
    </div>
  );
};

export default ReceiptDetail;
