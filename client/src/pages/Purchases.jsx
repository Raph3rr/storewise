import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import Loader from "../components/common/Loader.jsx";

const money = (value) => `₦${Number(value || 0).toLocaleString()}`;
const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    api
      .get("/purchases")
      .then(({ data }) => setPurchases(data.purchases || []))
      .catch((err) =>
        setError(
          err.response?.data?.message || "Could not load purchase history.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const visiblePurchases = useMemo(() => {
    const query = search.trim().toLowerCase();
    return purchases.filter((purchase) =>
      `${purchase.productName || ""} ${purchase.supplier || ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [purchases, search]);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="section-label">Inventory movement</p>
          <h1 className="page-title mt-2">Purchases</h1>
          <p className="page-subtitle">
            Record stock you buy and review purchase costs over time.
          </p>
        </div>
        <Link to="/purchases/new" state={{ from: "/purchases" }}>
          <Button>Record purchase</Button>
        </Link>
      </div>
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}
      <div className="mb-4">
        <input
          type="search"
          aria-label="Search purchases"
          placeholder="Search by product or supplier"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full max-w-md rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
        />
      </div>
      {loading ? (
        <Loader label="Loading purchase history..." />
      ) : purchases.length === 0 ? (
        <div className="surface-card px-5 py-12 text-center">
          <h2 className="text-lg font-semibold">No purchases recorded yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            Record a purchase to add a new product or increase stock for an
            existing one.
          </p>
          <Link to="/purchases/new" state={{ from: "/purchases" }} className="mt-5 inline-flex">
            <Button>Record a purchase</Button>
          </Link>
        </div>
      ) : visiblePurchases.length === 0 ? (
        <div className="surface-card px-5 py-10 text-center text-sm text-gray-500">
          No purchases match that search.
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Quantity</th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Unit cost
                  </th>
                  <th className="px-4 py-3 font-medium">Total cost</th>
                  <th className="px-4 py-3 font-medium">Supplier / notes</th>
                </tr>
              </thead>
              <tbody>
                {visiblePurchases.map((purchase) => (
                  <tr key={purchase._id} className="border-t border-gray-100">
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                      {new Date(
                        purchase.purchasedAt || purchase.createdAt,
                      ).toLocaleDateString()}
                    </td>
                    <td className="min-w-40 px-4 py-3 font-medium text-gray-800">
                      {purchase.productName}
                    </td>
                    <td className="px-4 py-3">{purchase.quantity}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {money(purchase.unitCost)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium">
                      {money(purchase.totalCost)}
                    </td>
                    <td className="max-w-xs px-4 py-3 text-gray-600">
                      {purchase.supplier || purchase.notes || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Purchases;
