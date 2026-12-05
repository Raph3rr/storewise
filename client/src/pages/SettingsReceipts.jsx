import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import Loader from "../components/common/Loader.jsx";

const SettingsReceipts = () => {
  const [footerMessage, setFooterMessage] = useState("");
  const [showLogo, setShowLogo] = useState(true);
  const [showSlogan, setShowSlogan] = useState(true);
  const [showPhone, setShowPhone] = useState(true);
  const [showEmail, setShowEmail] = useState(true);
  const [showAddress, setShowAddress] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/business");
        setFooterMessage(data.business.receiptSettings?.footerMessage || "");
        setShowLogo(data.business.receiptSettings?.showLogo ?? true);
        setShowSlogan(data.business.receiptSettings?.showSlogan ?? true);
        setShowPhone(data.business.receiptSettings?.showPhone ?? true);
        setShowEmail(data.business.receiptSettings?.showEmail ?? true);
        setShowAddress(data.business.receiptSettings?.showAddress ?? true);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load receipt settings",
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await api.put("/business", {
        receiptSettings: {
          footerMessage,
          showLogo,
          showSlogan,
          showPhone,
          showEmail,
          showAddress,
        },
      });
      setSuccess("Receipt settings updated");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save changes");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading receipt settings..." />;

  return (
    <div className="p-6 max-w-lg">
      <Link
        to="/settings"
        className="mb-4 inline-flex min-h-10 items-center justify-center rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-brand-dark transition-colors hover:bg-blue-100/70"
      >
        Back to Settings
      </Link>
      <h1 className="text-xl font-semibold mt-3 mb-1">Receipt Branding</h1>
      <p className="text-sm text-gray-500 mb-6">
        Choose which business details appear on receipts and invoices you share.
      </p>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 border border-red-200 text-danger text-sm px-3 py-2">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-md bg-green-50 border border-green-200 text-success text-sm px-3 py-2">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">
            Footer message
          </label>
          <textarea
            value={footerMessage}
            onChange={(e) => setFooterMessage(e.target.value)}
            rows={2}
            placeholder="Thank you for your patronage!"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>

        <fieldset className="rounded-lg border border-gray-200 bg-white p-4">
          <legend className="px-1 text-sm font-semibold text-gray-800">
            Business details to show
          </legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showLogo}
                onChange={(e) => setShowLogo(e.target.checked)}
              />
              Business logo
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showSlogan}
                onChange={(e) => setShowSlogan(e.target.checked)}
              />
              Business slogan
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showPhone}
                onChange={(e) => setShowPhone(e.target.checked)}
              />
              Phone number
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showEmail}
                onChange={(e) => setShowEmail(e.target.checked)}
              />
              Email address
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showAddress}
                onChange={(e) => setShowAddress(e.target.checked)}
              />
              Business address
            </label>
          </div>
        </fieldset>

        <Button type="submit" disabled={submitting} className="mt-2">
          {submitting ? "Saving..." : "Save changes"}
        </Button>
      </form>
    </div>
  );
};

export default SettingsReceipts;
