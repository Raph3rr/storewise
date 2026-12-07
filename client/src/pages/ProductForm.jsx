import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api.js";
import Input from "../components/common/Input.jsx";
import Button from "../components/common/Button.jsx";
import PageSkeleton from "../components/common/PageSkeleton.jsx";
import ImageUpload from "../components/common/ImageUpload.jsx";

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", price: "", category: "", image: "" });
  const [currentStock, setCurrentStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      navigate("/purchases/new", { replace: true });
      return;
    }
    const loadProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setForm({ name: data.product.name || "", price: data.product.price ?? "", category: data.product.category || "", image: data.product.image || "" });
        setCurrentStock(data.product.quantity);
      } catch (err) { setError(err.response?.data?.message || "Could not load product."); }
      finally { setLoading(false); }
    };
    loadProduct();
  }, [id, navigate]);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.put(`/products/${id}`, { name: form.name.trim(), price: form.price === "" ? null : Number(form.price), category: form.category.trim(), image: form.image });
      navigate("/products");
    } catch (err) { setError(err.response?.data?.message || "Something went wrong. Please try again."); }
    finally { setSubmitting(false); }
  };

  if (loading) return <PageSkeleton variant="form" />;

  return (
    <div className="page-shell max-w-3xl">
      <div className="page-header"><div><p className="section-label">Catalogue</p><h1 className="page-title mt-2">Edit product</h1><p className="page-subtitle">Product details live here; stock changes are recorded through Purchases.</p></div><Link to="/products" className="text-sm font-medium text-brand hover:underline">Back to products</Link></div>
      {error && <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">{error}</div>}
      <form onSubmit={handleSubmit} className="surface-card flex flex-col gap-5 p-5 sm:p-6">
        <ImageUpload label="Product photo (owner-uploaded)" value={form.image} onChange={(image) => setForm({ ...form, image })} />
        <Input label="Product name" name="name" value={form.name} onChange={handleChange} required />
        <Input label="Selling price (₦)" name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} />
        {form.price === "" && <p className="-mt-4 text-xs text-amber-800">Selling price needed before this product can be sold.</p>}
        <Input label="Category (optional)" name="category" value={form.category} onChange={handleChange} />
        <div className="rounded-md bg-[#E8EFF6] px-3 py-2 text-sm text-gray-600">Current stock: <strong className="text-gray-800">{currentStock}</strong>. To change stock, record a purchase.</div>
        <div className="flex flex-wrap gap-3 pt-1"><Button type="submit" loading={submitting} loadingLabel="Saving changes...">Save changes</Button><Button type="button" variant="secondary" onClick={() => navigate("/products")}>Cancel</Button></div>
      </form>
    </div>
  );
};

export default ProductForm;
