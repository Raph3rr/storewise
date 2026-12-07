import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Input from "../components/common/Input.jsx";
import Button from "../components/common/Button.jsx";
import PageSkeleton from "../components/common/PageSkeleton.jsx";
import ImageUpload from "../components/common/ImageUpload.jsx";

const categories = [
  "Perfume",
  "Thrift / Fashion",
  "Shoes",
  "Cosmetics",
  "Phones / Electronics",
  "Computers",
  "Mini Supermarket",
  "Food",
  "Services",
  "Freelance",
  "Other",
];

const SettingsBusiness = () => {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/business");
        setForm({
          name: data.business.name || "",
          category: data.business.category || "",
          description: data.business.description || "",
          phone: data.business.phone || "",
          whatsappNumber: data.business.whatsappNumber || "",
          email: data.business.email || "",
          address: data.business.address || "",
          city: data.business.city || "",
          state: data.business.state || "",
          logo: data.business.logo || "",
          slogan: data.business.slogan || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load business details",
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await api.put("/business", form);
      setSuccess("Business details updated");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save changes");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageSkeleton variant="settings" />;

  if (error && !form) {
    return (
      <div className="p-6">
        <p className="text-danger text-sm mb-3">{error}</p>
        <Link to="/onboarding" className="text-brand hover:underline text-sm">
          Finish business setup
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-lg page-enter">
      <Link
        to="/settings"
        className="mb-4 inline-flex min-h-10 items-center justify-center rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-brand-dark transition-colors hover:bg-blue-100/70"
      >
        Back to Settings
      </Link>
      <h1 className="text-xl font-semibold mt-3 mb-6">Business Details</h1>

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
        <ImageUpload
          label="Business logo"
          value={form.logo}
          onChange={(url) => setForm({ ...form, logo: url })}
        />

        <Input
          label="Business name"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <Input
          label="Slogan"
          name="slogan"
          value={form.slogan}
          onChange={handleChange}
          placeholder="e.g. Home of Quality Wears"
          maxLength={80}
        />

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={2}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Phone number"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
          />
          <div>
            <Input
              label="WhatsApp number"
              name="whatsappNumber"
              type="tel"
              value={form.whatsappNumber}
              onChange={handleChange}
            />
            <p className="mt-1 text-xs text-gray-500">
              Used for storefront orders. Enter the same number if you also use
              it for calls.
            </p>
          </div>
          <div className="sm:col-span-2">
            <Input
              label="Business email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>
        </div>

        <Input
          label="Address"
          name="address"
          value={form.address}
          onChange={handleChange}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="City"
            name="city"
            value={form.city}
            onChange={handleChange}
          />
          <Input
            label="State"
            name="state"
            value={form.state}
            onChange={handleChange}
          />
        </div>

        <Button type="submit" loading={submitting} loadingLabel="Saving changes..." className="mt-2">
          Save changes
        </Button>
      </form>
    </div>
  );
};

export default SettingsBusiness;
