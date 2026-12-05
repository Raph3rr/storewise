import { useEffect, useState } from "react";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import Loader from "../components/common/Loader.jsx";

const Storefront = () => {
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toggling, setToggling] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/business");
      setBusiness(data.business);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load business");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggle = async () => {
    setToggling(true);
    try {
      const { data } = await api.put("/business", {
        storefrontEnabled: !business.storefrontEnabled,
      });
      setBusiness(data.business);
    } catch (err) {
      alert(err.response?.data?.message || "Could not update storefront");
    } finally {
      setToggling(false);
    }
  };

  const storeUrl = business
    ? `${window.location.origin}/store/${business.slug}`
    : "";

  const handleCopy = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <Loader label="Loading storefront..." />;
  if (error) return <div className="p-6 text-danger text-sm">{error}</div>;

  return (
    <div className="mx-auto w-full max-w-4xl p-5 sm:p-8">
      <header className="mb-7">
        <p className="section-label">Online sales channel</p>
        <h1 className="page-title mt-2">Storefront</h1>
        <p className="page-subtitle max-w-2xl">
          Manage the public page where customers can browse your products and
          contact you to order.
        </p>
      </header>

      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-base font-semibold text-gray-900">
                Storefront status
              </h2>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${business.storefrontEnabled ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}
              >
                {business.storefrontEnabled ? "Live" : "Off"}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {business.storefrontEnabled
                ? "Anyone with your link can view your products."
                : "Turn this on to make your storefront publicly visible."}
            </p>
          </div>
          <Button
            variant={business.storefrontEnabled ? "secondary" : "primary"}
            onClick={handleToggle}
            disabled={toggling}
            className="w-full shrink-0 whitespace-nowrap sm:w-auto"
          >
            {toggling
              ? "Saving..."
              : business.storefrontEnabled
                ? "Turn off"
                : "Turn on"}
          </Button>
        </div>
      </section>

      {business.storefrontEnabled && (
        <section className="surface-card mt-5 p-5 sm:p-6">
          <h2 className="text-base font-semibold text-gray-900">
            Share your storefront
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Send this link to customers so they can browse your available
            products.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={storeUrl}
              aria-label="Your public storefront link"
              className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700"
              onFocus={(e) => e.target.select()}
            />
            <Button
              type="button"
              onClick={handleCopy}
              className="w-full whitespace-nowrap sm:w-auto"
            >
              {copied ? "Copied!" : "Copy link"}
            </Button>
          </div>
          <a
            href={storeUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-md bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
          >
            Open storefront
          </a>
        </section>
      )}
    </div>
  );
};

export default Storefront;
