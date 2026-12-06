import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import Input from "../components/common/Input.jsx";
import ImageUpload from "../components/common/ImageUpload.jsx";
import Loader from "../components/common/Loader.jsx";

const today = () => {
  const date = new Date();
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 10);
};
const money = (value) => `₦${Number(value || 0).toLocaleString()}`;

const PurchaseForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.from || "/purchases";
  const [searchParams] = useSearchParams();
  const initialProductId = searchParams.get("productId") || "";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(initialProductId ? "existing" : "existing");
  const [productId, setProductId] = useState(initialProductId);
  const [newProduct, setNewProduct] = useState({ name: "", price: "", category: "", image: "" });
  const [form, setForm] = useState({ quantity: "1", unitCost: "", purchasedAt: today(), supplier: "", notes: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/products").then(({ data }) => {
      const items = data.products || [];
      setProducts(items);
      if (!productId && items.length === 0) setMode("new");
    }).catch((err) => setError(err.response?.data?.message || "Could not load products."))
      .finally(() => setLoading(false));
  }, []);

  const totalCost = useMemo(() => Number(form.quantity || 0) * Number(form.unitCost || 0), [form.quantity, form.unitCost]);
  const handleFormChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const handleNewProductChange = (event) => setNewProduct({ ...newProduct, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (mode === "existing" && !productId) { setError("Choose a product to restock."); return; }
    if (mode === "new" && !newProduct.name.trim()) { setError("Enter a product name."); return; }
    const quantity = Number(form.quantity);
    const unitCost = Number(form.unitCost);
    if (!Number.isInteger(quantity) || quantity < 1) { setError("Quantity must be a whole number greater than zero."); return; }
    if (!Number.isFinite(unitCost) || unitCost < 0) { setError("Enter a valid purchase unit cost."); return; }

    setSubmitting(true);
    try {
      const payload = {
        ...(mode === "existing" ? { productId } : { newProduct: { name: newProduct.name.trim(), price: newProduct.price === "" ? null : Number(newProduct.price), category: newProduct.category.trim(), image: newProduct.image } }),
        quantity,
        unitCost,
        purchasedAt: form.purchasedAt || today(),
        supplier: form.supplier.trim(),
        notes: form.notes.trim(),
      };
      await api.post("/purchases", payload);
      navigate("/purchases");
    } catch (err) { setError(err.response?.data?.message || "Could not record this purchase."); }
    finally { setSubmitting(false); }
  };

  if (loading) return <Loader label="Loading products..." />;
  const selectedProduct = products.find((product) => product._id === productId);

  return (
    <div className="page-shell max-w-4xl">
      <div className="page-header"><div><p className="section-label">Inventory movement</p><h1 className="page-title mt-2">Record a purchase</h1><p className="page-subtitle">Add stock and record what it cost. Selling price is kept separate.</p></div><Link to="/purchases" className="text-sm font-medium text-brand hover:underline">Purchase history</Link></div>
      {error && <div role="alert" className="mb-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">{error}</div>}

      <form onSubmit={handleSubmit} className="surface-card flex flex-col gap-6 p-5 sm:p-6">
        <div>
          <p className="mb-2 text-sm font-medium text-gray-800">What are you adding?</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Purchase product option">
            <button type="button" onClick={() => setMode("existing")} disabled={products.length === 0} className={`rounded-md border px-3 py-2 text-sm font-medium ${mode === "existing" ? "border-brand bg-brand-light text-brand-dark" : "border-gray-200 bg-white text-gray-600"}`}>Restock existing product</button>
            <button type="button" onClick={() => setMode("new")} className={`rounded-md border px-3 py-2 text-sm font-medium ${mode === "new" ? "border-brand bg-brand-light text-brand-dark" : "border-gray-200 bg-white text-gray-600"}`}>Create a product</button>
          </div>
        </div>

        {mode === "existing" ? (
          <div className="flex flex-col gap-1"><label htmlFor="productId" className="text-sm font-medium text-gray-700">Product</label><select id="productId" value={productId} onChange={(event) => setProductId(event.target.value)} required className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"><option value="">Select a product</option>{products.map((product) => <option key={product._id} value={product._id}>{product.name} · {product.quantity} on hand{product.quantity === 0 ? " · out of stock" : ""}</option>)}</select>{selectedProduct && <p className="text-xs text-gray-500">Current selling price: {selectedProduct.price === null || selectedProduct.price === undefined ? "needed" : money(selectedProduct.price)}. Restocking will not change it.</p>}</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><ImageUpload label="Product photo (optional, owner-uploaded)" value={newProduct.image} onChange={(image) => setNewProduct({ ...newProduct, image })} /></div>
            <Input label="Product name" name="name" value={newProduct.name} onChange={handleNewProductChange} required />
            <Input label="Category (optional)" name="category" value={newProduct.category} onChange={handleNewProductChange} />
            <div><Input label="Selling price (₦, optional)" name="price" type="number" min="0" step="0.01" value={newProduct.price} onChange={handleNewProductChange} /><p className="mt-1 text-xs text-gray-500">You can add this later in Products.</p></div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Quantity purchased" name="quantity" type="number" min="1" step="1" value={form.quantity} onChange={handleFormChange} required />
          <Input label="Purchase unit cost (₦)" name="unitCost" type="number" min="0" step="0.01" value={form.unitCost} onChange={handleFormChange} required />
          <Input label="Purchase date" name="purchasedAt" type="date" value={form.purchasedAt} onChange={handleFormChange} required />
          <Input label="Supplier (optional)" name="supplier" value={form.supplier} onChange={handleFormChange} />
          <div className="sm:col-span-2"><label htmlFor="purchase-notes" className="mb-1 block text-sm font-medium text-gray-700">Notes (optional)</label><textarea id="purchase-notes" name="notes" rows="3" value={form.notes} onChange={handleFormChange} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" placeholder="Add a note about this purchase" /></div>
        </div>

        <div className="flex flex-col gap-3 rounded-md bg-[#E8EFF6] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-medium text-gray-700">Total purchase cost</p><p className="mt-0.5 text-xs text-gray-500">Quantity × purchase unit cost. This does not change selling price.</p></div><p className="text-xl font-semibold text-brand-navy">{money(totalCost)}</p></div>
        {mode === "new" && newProduct.price === "" && <p className="-mt-3 text-sm text-amber-800">Selling price needed. This product cannot be sold until you add a selling price in Products.</p>}
        <div className="flex flex-wrap gap-3"><Button type="submit" disabled={submitting}>{submitting ? "Saving purchase..." : "Save purchase"}</Button><Button type="button" variant="secondary" onClick={() => navigate(returnTo)}>Cancel</Button></div>
      </form>
    </div>
  );
};

export default PurchaseForm;
