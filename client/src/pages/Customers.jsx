import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import Input from "../components/common/Input.jsx";
import Modal from "../components/common/Modal.jsx";
import Loader from "../components/common/Loader.jsx";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/customers");
      setCustomers(data.customers);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openModal = () => {
    setForm({ name: "", phone: "", email: "", address: "" });
    setFormError("");
    setModalOpen(true);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) {
      setFormError("Name is required");
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      const { data } = await api.post("/customers", form);
      setCustomers((prev) =>
        [...prev, data.customer].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not add customer");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <p className="section-label">Customer records</p>
          <h1 className="page-title mt-2">Customers</h1>
          <p className="page-subtitle">
            Keep customer details together and review their sales and invoices.
          </p>
        </div>
        <Button onClick={openModal} className="shrink-0">
          + Add Customer
        </Button>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <section aria-labelledby="customer-list-title">
        <div className="mb-3">
          <p className="section-label">Directory</p>
          <h2
            id="customer-list-title"
            className="mt-1 text-lg font-semibold text-ink"
          >
            Customer list
          </h2>
        </div>

        {loading ? (
          <div className="surface-card p-6">
            <Loader label="Loading customers..." />
          </div>
        ) : customers.length === 0 ? (
          error ? (
            <div className="surface-card px-5 py-10 text-center text-sm text-gray-500">
              The customer list is unavailable until the loading issue is
              resolved.
            </div>
          ) : (
            <div className="surface-card px-5 py-14 text-center">
              <h3 className="font-medium text-gray-800">No customers yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Add a customer to keep their contact details and purchase
                history together.
              </p>
              <Button onClick={openModal} className="mt-4">
                Add your first customer
              </Button>
            </div>
          )
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead className="text-left">
                  <tr>
                    <th className="px-5 py-3 font-medium">Name</th>
                    <th className="px-5 py-3 font-medium">Phone</th>
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer._id} className="border-t border-gray-100">
                      <td className="px-5 py-4 font-medium text-gray-800">
                        {customer.name}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {customer.phone || "—"}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {customer.email || "—"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/customers/${customer._id}`}
                          aria-label={`View ${customer.name}`}
                          className="inline-flex min-h-9 items-center justify-center rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Customer"
      >
        {formError && (
          <div
            role="alert"
            className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger"
          >
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            label="Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <Input
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
          />
          <Input
            label="Address"
            name="address"
            value={form.address}
            onChange={handleChange}
          />
          <Button type="submit" disabled={submitting} className="mt-1">
            {submitting ? "Adding..." : "Add Customer"}
          </Button>
        </form>
      </Modal>
    </div>
  );
};

export default Customers;
