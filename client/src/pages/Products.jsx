import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import PageSkeleton from "../components/common/PageSkeleton.jsx";
import RevealOnScroll from "../components/common/RevealOnScroll.jsx";

const Products = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [threshold, setThreshold] = useState(5);
  const [thresholdInput, setThresholdInput] = useState("5");
  const [savingThreshold, setSavingThreshold] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [productsRes, businessRes] = await Promise.allSettled([
        api.get("/products"),
        api.get("/business"),
      ]);
      if (productsRes.status === "fulfilled")
        setProducts(productsRes.value.data.products || []);
      else
        setError(
          productsRes.reason?.response?.data?.message ||
            "Could not load products.",
        );
      if (businessRes.status === "fulfilled") {
        const value = businessRes.value.data.business.lowStockThreshold ?? 5;
        setThreshold(value);
        setThresholdInput(String(value));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDelete = (product) => {
    setProductToDelete(product);
  };

  const confirmDelete = async () => {
    if (!productToDelete || deletingProduct) return;

    setDeletingProduct(true);
    try {
      await api.delete(`/products/${productToDelete._id}`);
      setProducts((prev) =>
        prev.filter((product) => product._id !== productToDelete._id),
      );
      setProductToDelete(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not delete this product.",
      );
      setProductToDelete(null);
    } finally {
      setDeletingProduct(false);
    }
  };

  const handleSaveThreshold = async () => {
    const value = Number(thresholdInput);
    if (!Number.isFinite(value) || value < 0) return;
    setSavingThreshold(true);
    try {
      await api.put("/business", { lowStockThreshold: value });
      setThreshold(value);
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Could not save alert setting.",
      );
    } finally {
      setSavingThreshold(false);
    }
  };

  const actionClass =
    "inline-flex min-h-9 items-center justify-center rounded-md border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  const lowStockProducts = products.filter(
    (product) => product.quantity <= threshold,
  );
  const lowStockCount = products.filter(
    (product) => product.quantity > 0 && product.quantity <= threshold,
  ).length;
  const outOfStockCount = products.filter(
    (product) => product.quantity <= 0,
  ).length;
  const productsWithUnknownCost = products.filter(
    (product) =>
      product.quantity > 0 &&
      (product.weightedAverageCost === null ||
        product.weightedAverageCost === undefined ||
        !Number.isFinite(Number(product.weightedAverageCost))),
  ).length;
  const inventoryValue = products.reduce((sum, product) => {
    const cost = Number(product.weightedAverageCost);
    return sum + (product.quantity > 0 && Number.isFinite(cost) ? product.quantity * cost : 0);
  }, 0);
  const money = (value) =>
    `₦${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesQuery =
        !query ||
        `${product.name} ${product.category || ""}`
          .toLowerCase()
          .includes(query);
      const unpriced =
        product.price === null ||
        product.price === undefined ||
        !Number.isFinite(Number(product.price));
      const matchesFilter =
        filter === "all" ||
        (filter === "low" &&
          product.quantity > 0 &&
          product.quantity <= threshold) ||
        (filter === "out" && product.quantity <= 0) ||
        (filter === "unpriced" && unpriced);
      return matchesQuery && matchesFilter;
    });
  }, [products, search, filter, threshold]);

  if (loading) return <PageSkeleton variant="products" />;

  return (
    <div className="page-shell page-enter">
      <div className="page-header">
        <div>
          <p className="section-label">Inventory</p>
          <h1 className="page-title mt-2">Products</h1>
          <p className="page-subtitle">
            Your catalogue and current stock, kept in one place.
          </p>
        </div>
        <Link to="/purchases/new" state={{ from: "/products" }}>
          <Button>Record purchase</Button>
        </Link>
      </div>

      <RevealOnScroll as="section" className="summary-strip mb-5 grid grid-cols-2 sm:grid-cols-3" aria-label="Inventory overview">
        <div className="summary-item"><p className="summary-label">Total inventory value</p><p className="summary-value">{productsWithUnknownCost > 0 ? "Incomplete" : money(inventoryValue)}</p><p className="summary-hint">Cost of stock on hand</p></div>
        <div className="summary-item"><p className="summary-label">Low stock</p><p className="summary-value">{lowStockCount.toLocaleString()}</p><p className="summary-hint">Products needing attention</p></div>
        <div className="summary-item"><p className="summary-label">Out of stock</p><p className="summary-value">{outOfStockCount.toLocaleString()}</p><p className="summary-hint">No units remaining</p></div>
      </RevealOnScroll>

      <RevealOnScroll>
      <div className="mb-5 rounded-lg border border-gray-200 bg-white px-3 py-3 sm:px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <label htmlFor="low-stock-threshold" className="text-gray-600">
              Alert me at
            </label>
            <input
              id="low-stock-threshold"
              type="number"
              min="0"
              value={thresholdInput}
              onChange={(event) => setThresholdInput(event.target.value)}
              className="w-16 rounded border border-gray-300 px-2 py-1 text-center"
            />
            <span className="text-gray-600">units or fewer</span>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={handleSaveThreshold}
            loading={savingThreshold}
            loadingLabel="Saving alert..."
            disabled={Number(thresholdInput) === threshold}
            className="min-h-10 w-full sm:w-auto"
          >
            Save alert
          </Button>
          <span className="border-t border-gray-100 pt-2 text-xs text-gray-500 sm:ml-auto sm:border-0 sm:pt-0">
            {lowStockProducts.length} product
            {lowStockProducts.length === 1 ? "" : "s"} need attention
          </span>
        </div>
      </div>
      </RevealOnScroll>

      {lowStockProducts.length > 0 && (
        <div className="mb-5 flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {lowStockProducts.length} product
            {lowStockProducts.length === 1 ? " is" : "s are"} at or below your
            low-stock threshold.
          </span>
          <Link to="/purchases/new" state={{ from: "/products" }} className="font-semibold underline">
            Record a purchase
          </Link>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <RevealOnScroll>
      <div className="mb-4 grid grid-cols-[minmax(0,55fr)_minmax(0,45fr)] gap-2 sm:gap-3">
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products or categories"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-w-0 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
        />
        <select
          aria-label="Filter products"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="min-w-0 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All products</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
          <option value="unpriced">Selling price needed</option>
        </select>
      </div>

      {products.length === 0 ? (
        <div className="surface-card px-5 py-12 text-center">
          <h2 className="text-lg font-semibold">
            Your catalogue is ready for its first purchase
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            Record a purchase to create a product and add its opening stock.
          </p>
          <Link to="/purchases/new" state={{ from: "/products" }} className="mt-5 inline-flex">
            <Button>Record your first purchase</Button>
          </Link>
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="surface-card px-5 py-12 text-center text-sm text-gray-500">
          No products match those filters.
        </div>
      ) : (
        <div className="surface-card min-w-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Selling price
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    On hand
                  </th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.map((product) => {
                  const needsPrice =
                    product.price === null ||
                    product.price === undefined ||
                    !Number.isFinite(Number(product.price));
                  const isLow = product.quantity <= threshold;
                  const status =
                    product.quantity <= 0
                      ? "Out of stock"
                      : isLow
                        ? "Low stock"
                        : "In stock";
                  return (
                    <tr key={product._id} className="border-t border-gray-100">
                      <td className="min-w-48 px-4 py-3">
                        <div className="flex items-center gap-3">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-10 w-10 rounded-md border border-gray-200 object-cover"
                            />
                          ) : (
                            <span
                              className="flex h-10 w-10 items-center justify-center rounded-md bg-[#E8EFF6] text-xs font-semibold text-brand"
                              aria-hidden="true"
                            >
                              {product.name?.slice(0, 1)?.toUpperCase() || "P"}
                            </span>
                          )}
                          <span className="font-medium text-gray-800">
                            {product.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {product.category || "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {needsPrice ? (
                          <span className="font-medium text-amber-800">
                            Selling price needed
                          </span>
                        ) : (
                          `₦${Number(product.price).toLocaleString()}`
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {product.quantity}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex whitespace-nowrap rounded px-2 py-1 text-xs font-medium ${product.quantity <= 0 ? "bg-red-50 text-danger" : isLow ? "bg-amber-50 text-amber-800" : "bg-[#E8EFF6] text-brand"}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="min-w-[260px] px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Link
                            to={`/purchases/new?productId=${product._id}`}
                            state={{ from: "/products" }}
                            className={`${actionClass} border-gray-200 bg-white text-brand focus-visible:outline-brand`}
                          >
                            Restock
                          </Link>
                          <Link
                            to={`/products/${product._id}/edit`}
                            className={`${actionClass} border-gray-200 bg-white text-gray-700 focus-visible:outline-brand`}
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            className={`${actionClass} border-red-200 bg-white text-danger focus-visible:outline-red-500`}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      </RevealOnScroll>

      {productToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingProduct) {
              setProductToDelete(null);
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            aria-describedby="delete-product-description"
            className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-danger">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M3 6h18" />
                  <path d="M19 6v14H5L4 6" />
                  <path d="M9 6V4h6v2" />
                  <path d="M10 11v5M14 11v5" />
                </svg>
              </div>
              <div className="min-w-0">
                <h2
                  id="delete-product-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  Delete product?
                </h2>
                <p
                  id="delete-product-description"
                  className="mt-1 text-sm leading-6 text-gray-600"
                >
                  You are about to remove <strong className="font-semibold text-gray-900">{productToDelete.name}</strong> from your active product catalogue. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-lg bg-[#F3F7FB] px-3 py-3 text-sm leading-5 text-[#244B78]">
              Its existing purchase history, sales records and receipts will remain available.
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                disabled={deletingProduct}
                className="inline-flex min-h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deletingProduct}
                className="inline-flex min-h-10 items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingProduct && (
                  <span aria-hidden="true" className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                )}
                {deletingProduct ? "Deleting..." : "Delete Product"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default Products;
