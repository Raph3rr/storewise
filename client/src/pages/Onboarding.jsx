import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";
import Input from "../components/common/Input.jsx";
import Button from "../components/common/Button.jsx";
import ImageUpload from "../components/common/ImageUpload.jsx";
import BrandLockup from "../components/common/BrandLockup.jsx";
import setupIllustration from "../assets/images/storewise-login-illustration.webp";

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

const Onboarding = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    phone: "",
    whatsappNumber: "",
    email: "",
    address: "",
    city: "",
    state: "",
    footerMessage: "",
    logo: "",
    slogan: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/business", form);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] lg:grid lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
      <aside className="hidden min-h-screen flex-col justify-between bg-[#E8EFF6] px-8 py-8 lg:flex xl:px-12 2xl:px-16">
        <BrandLockup slogan />

        <div className="mx-auto w-full max-w-lg">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-brand">
            BUSINESS PROFILE
          </p>
          <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-tight text-brand-dark xl:text-4xl">
            Put your business details in one place.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-gray-600 xl:text-base">
            These details appear on your receipts and invoices. You can update
            them later in Settings.
          </p>
          <img
            src={setupIllustration}
            alt="A small-business owner recording shop stock in a notebook."
            className="mx-auto mt-5 max-h-[360px] w-full object-contain object-right"
          />
        </div>

        <p className="text-sm text-gray-600">
          A clear profile helps customers recognize your business.
        </p>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-3 py-5 sm:px-4 lg:bg-transparent lg:px-8 lg:py-6">
        <section className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 lg:max-w-4xl lg:p-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand lg:hidden">
            Business details
          </p>
          <h1 className="mb-1 text-xl font-semibold text-brand-dark lg:text-2xl">
            Set up your business
          </h1>
          <p className="mb-5 text-sm leading-5 text-gray-600 lg:mb-6">
            This information appears on your receipts and invoices. You can
            change it later in Settings.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 lg:grid-cols-2"
          >
            <div className="lg:col-span-2">
              <ImageUpload
                label="Business logo (optional — you can add this later in Settings)"
                value={form.logo}
                onChange={(url) => setForm({ ...form, logo: url })}
              />
            </div>

            <Input
              label="Business name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <Input
              label="Slogan (optional)"
              name="slogan"
              value={form.slogan}
              onChange={handleChange}
              placeholder="e.g. Home of Quality Wears"
              maxLength={80}
            />

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Category
              </label>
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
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
                  If this is the same number you use for calls, enter it in both
                  fields.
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

            <div className="lg:col-span-2">
              <Input
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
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

            <div className="lg:col-span-2">
              <Input
                label="Receipt footer message (optional)"
                name="footerMessage"
                value={form.footerMessage}
                onChange={handleChange}
                placeholder="Thank you for your patronage!"
              />
            </div>

            <div className="lg:col-span-2">
              <Button
                type="submit"
                disabled={submitting}
                className="mt-1 w-full py-2.5 sm:w-auto sm:min-w-40"
              >
                {submitting ? "Saving..." : "Finish setup"}
              </Button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default Onboarding;
