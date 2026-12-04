import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api.js";
import Input from "../components/common/Input.jsx";
import Button from "../components/common/Button.jsx";
import Loader from "../components/common/Loader.jsx";

const NewSale = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const fromInvoiceId = searchParams.get("fromInvoice");

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [prefillNote, setPrefillNote] = useState("");
  const [skippedItems, setSkippedItems] = useState([]);
  const [blockedInvoiceItems, setBlockedInvoiceItems] = useState([]);

  const [customerName, setCustomerName] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedQty, setSelectedQty] = useState(1);
  const [cart, setCart] = useState([]); // [{ productId, name, price, quantity }]

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data } = await api.get("/products");
        setProducts(data.products);

        try {
          const custRes = await api.get("/customers");
          setCustomers(custRes.data.customers);
        } catch (custErr) {
          // fine to continue without saved customers — walk-in name still works
        }

        if (fromInvoiceId) {
          const invRes = await api.get(`/invoices/${fromInvoiceId}`);
          const invoice = invRes.data.invoice;
          setCustomerName(invoice.customerName);

          const matched = [];
          const skipped = [];
          const blocked = [];
          invoice.items.forEach((item) => {
            // Only items tied to a real product in the catalog can be pre-filled —
            // a custom line item on an invoice (e.g. a service) has nothing to deduct stock from.
            const product =
              item.productId &&
              data.products.find((p) => p._id === item.productId);
            const stillExists = Boolean(
              product &&
              typeof product.price === "number" &&
              Number.isFinite(product.price) &&
              product.price >= 0 &&
              product.quantity >= item.quantity,
            );
            if (stillExists) {
              matched.push({
                productId: item.productId,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
              });
            } else {
              skipped.push(item.name);
              if (item.productId) blocked.push(item.name);
            }
          });
          setCart(matched);
          setSkippedItems(skipped);
          setBlockedInvoiceItems(blocked);
          setPrefillNote(
            `Pre-filled from the invoice you just marked paid for ${invoice.customerName}. Review before recording.`,
          );
        }
      } catch (err) {
        setError(err.response?.data?.message || "Could not load products");
      } finally {
        setLoadingProducts(false);
      }
    };
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromInvoiceId]);

  const handleAddToCart = () => {
    if (!selectedProductId || selectedQty < 1) return;
    const product = products.find((p) => p._id === selectedProductId);
    if (
      !product ||
      product.quantity < 1 ||
      typeof product.price !== "number" ||
      !Number.isFinite(product.price) ||
      product.price < 0
    )
      return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + Number(selectedQty) }
            : item,
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity: Number(selectedQty),
        },
      ];
    });
    setSelectedProductId("");
    setSelectedQty(1);
  };

  const handleRemoveFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = async () => {
    if (cart.length === 0) {
      setError("Add at least one product to the sale");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/sales", {
        customerId: selectedCustomerId || undefined,
        customerName: customerName || undefined,
        invoiceId: fromInvoiceId || undefined,
        items: cart.map(({ productId, quantity, price }) => ({
          productId,
          quantity,
          ...(fromInvoiceId ? { invoicePrice: Number(price) } : {}),
        })),
      });
      navigate(`/receipt/${data.receipt.token}`, {
        state: { from: location.state?.from || "/sales/new" },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProducts) return <Loader label="Loading products..." />;

  const saleableProducts = products.filter(
    (product) =>
      product.quantity > 0 &&
      typeof product.price === "number" &&
      Number.isFinite(product.price) &&
      product.price >= 0,
  );

  if (!loadingProducts && products.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold mb-4">New Sale</h1>
        <p className="text-gray-500 text-sm">
          You don't have any products yet.{" "}
          <button
            onClick={() => navigate("/purchases/new")}
            className="text-brand hover:underline"
          >
            Record a purchase first
          </button>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-xl font-semibold mb-6">New Sale</h1>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 border border-red-200 text-danger text-sm px-3 py-2">
          {error}
        </div>
      )}

      {prefillNote && (
        <div className="mb-4 rounded-md bg-brand-light border border-brand/30 text-brand-dark text-sm px-3 py-2">
          {prefillNote}
        </div>
      )}

      {skippedItems.length > 0 && (
        <div className="mb-4 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-sm px-3 py-2">
          These invoice items could not be added to the sale because they are
          not priced catalogue products:{" "}
          <strong>{skippedItems.join(", ")}</strong>
        </div>
      )}

      {blockedInvoiceItems.length > 0 && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger"
        >
          This invoice cannot be recorded as a sale until its linked products
          are priced and have enough stock:{" "}
          <strong>{blockedInvoiceItems.join(", ")}</strong>. The invoice remains
          paid; resolve the inventory issue before retrying.
        </div>
      )}

      {customers.length > 0 && (
        <div className="flex flex-col gap-1 mb-4">
          <label className="text-sm font-medium text-gray-700">
            Select a saved customer (optional)
          </label>
          <select
            value={selectedCustomerId}
            onChange={(e) => {
              const custId = e.target.value;
              setSelectedCustomerId(custId);
              const found = customers.find((c) => c._id === custId);
              setCustomerName(found ? found.name : "");
            }}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <option value="">Walk-in / type a name below</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <Input
        label="Customer name (optional)"
        value={customerName}
        onChange={(e) => {
          setCustomerName(e.target.value);
          if (selectedCustomerId) setSelectedCustomerId(""); // typing manually overrides the picker
        }}
        placeholder="Walk-in customer"
      />

      <div className="flex flex-col sm:flex-row sm:items-end gap-3 mt-4">
        <div className="flex-1 flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Product</label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <option value="">Select a product</option>
            {products.map((p) => (
              <option
                key={p._id}
                value={p._id}
                disabled={
                  p.quantity < 1 ||
                  typeof p.price !== "number" ||
                  !Number.isFinite(p.price) ||
                  p.price < 0
                }
              >
                {p.name} —{" "}
                {typeof p.price !== "number" || p.price < 0
                  ? "selling price needed"
                  : `₦${p.price.toLocaleString()}`}{" "}
                ({p.quantity} in stock)
              </option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-24">
          <Input
            label="Qty"
            type="number"
            min="1"
            value={selectedQty}
            onChange={(e) => setSelectedQty(e.target.value)}
          />
        </div>
        <Button type="button" variant="secondary" onClick={handleAddToCart}>
          Add
        </Button>
      </div>

      {products.length > 0 && saleableProducts.length === 0 && (
        <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          No products are ready to sell. Add stock through Purchases and set a
          selling price in Products.
        </p>
      )}

      {cart.length > 0 && (
        <div className="mt-6 bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-4 py-2 font-medium">Item</th>
                  <th className="px-4 py-2 font-medium">Qty</th>
                  <th className="px-4 py-2 font-medium">Subtotal</th>
                  <th className="px-4 py-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item.productId} className="border-t border-gray-100">
                    <td className="px-4 py-2">{item.name}</td>
                    <td className="px-4 py-2">{item.quantity}</td>
                    <td className="px-4 py-2">
                      ₦{(item.price * item.quantity).toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button
                        onClick={() => handleRemoveFromCart(item.productId)}
                        className="text-danger hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 flex items-center justify-between font-semibold">
            <span>Total</span>
            <span>₦{total.toLocaleString()}</span>
          </div>
        </div>
      )}

      <div className="flex gap-3 mt-6">
        <Button
          onClick={handleSubmit}
          disabled={
            submitting || cart.length === 0 || blockedInvoiceItems.length > 0
          }
        >
          {submitting ? "Recording sale..." : "Record Sale"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate("/dashboard")}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default NewSale;
