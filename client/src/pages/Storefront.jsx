import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import PageSkeleton from "../components/common/PageSkeleton.jsx";

const Storefront = () => {
  const [business, setBusiness] = useState(null);
  const [premium, setPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toggling, setToggling] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const { data: access } = await api.get("/storefront/manage/access");
        if (!active) return;
        setPremium(Boolean(access.premium));

        if (access.premium) {
          const { data } = await api.get("/business");
          if (active) setBusiness(data.business);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Could not load storefront");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const handleToggle = async () => {
    if (!business) return;
    setToggling(true);
    try {
      const { data } = await api.put("/storefront/manage/toggle", {
        enabled: !business.storefrontEnabled,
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(storeUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Could not copy the storefront link. Please copy it manually.");
    }
  };

  if (loading) return <PageSkeleton variant="storefront" />;
  if (error) return <div className="p-6 text-danger text-sm">{error}</div>;

  if (!premium) {
    return (
      <div className="mx-auto w-full max-w-4xl p-5 sm:p-8">
        <header className="mb-7">
          <p className="section-label">Online sales channel</p>
          <h1 className="page-title mt-2">Storefront</h1>
          <p className="page-subtitle max-w-2xl">
            Give your business a public product catalogue where customers can
            browse available items and contact you to place orders through
            WhatsApp.
          </p>
        </header>

        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span
              className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-light text-brand-dark"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M3 9h18M8 4v5m8-5v5M7 14h4m2 0h4m-10 3h3" />
              </svg>
            </span>
            <div className="min-w-0">
              <span className="inline-flex rounded-full bg-brand-light px-2.5 py-1 text-xs font-semibold text-brand-dark">
                Premium feature
              </span>
              <h2 className="mt-3 text-lg font-semibold text-gray-900">
                Bring your product catalogue online
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Storefront lets customers discover your available products,
                view prices and send their orders to your business through
                WhatsApp. You control when your storefront is publicly visible.
              </p>
            </div>
          </div>
          <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-semibold text-gray-900">
              Storefront is available on Premium
            </p>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              Upgrade your workspace to access storefront management, switch
              your storefront on or off, and share your public catalogue with
              customers.
            </p>
            <p className="mt-3 text-xs text-gray-500">
              Plan pricing and subscription management will be configured in
              Settings.
            </p>
          </div>
        </section>
      </div>
    );
  }

  if (!business) {
    return <div className="p-6 text-sm text-gray-600">Business details could not be loaded.</div>;
  }

  return (
    <div className="mx-auto w-full max-w-4xl p-5 sm:p-8">
      <header className="mb-7">
        <p className="section-label">Online sales channel</p>
        <h1 className="page-title mt-2">Storefront</h1>
        <p className="page-subtitle max-w-2xl">
          Make your products available online so customers can browse your
          catalogue and contact you to order.
        </p>
      </header>

      <section className="border-b border-[var(--sw-line)] pb-5">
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
                ? "Your public storefront is available to customers."
                : "Your storefront is currently hidden from the public."}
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

      <section className="mt-5 border-b border-[var(--sw-line)] pb-5">
        <h2 className="text-base font-semibold text-gray-900">
          Manage your storefront information
        </h2>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          The information displayed on your public storefront, including your
          business name, logo, slogan, category, description and location, comes
          from your Business Details. To change any of this information, go to{" "}
          <Link
            to="/settings/business"
            className="font-semibold text-brand-dark underline decoration-brand/40 underline-offset-2 hover:decoration-brand"
          >
            Settings → Business Details
          </Link>
          . Your product catalogue and product information are managed from
          Products.
        </p>
      </section>

      {business.storefrontEnabled && (
        <section className="mt-5 pb-2">
          <h2 className="text-base font-semibold text-gray-900">
            View your storefront
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Open your public catalogue or copy its link to share with customers.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={storeUrl}
              aria-label="Your public storefront link"
              className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700"
              onFocus={(event) => event.target.select()}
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
            View storefront
          </a>
        </section>
      )}
    </div>
  );
};

export default Storefront;
