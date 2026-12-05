import { Link } from "react-router-dom";

const SettingsBilling = () => (
  <div className="p-6 max-w-2xl">
    <Link
      to="/settings"
      className="mb-4 inline-flex min-h-10 items-center justify-center rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-brand-dark transition-colors hover:bg-blue-100/70"
    >
      Back to Settings
    </Link>

    <p className="section-label mb-2">Settings</p>
    <h1 className="text-xl font-semibold mb-2">Billing</h1>
    <p className="text-sm text-gray-500 mb-6">
      Plan and payment settings will be managed here once the billing details
      are agreed.
    </p>

    <section
      className="bg-white border border-gray-200 rounded-lg p-5 sm:p-6"
      aria-labelledby="billing-planned-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="billing-planned-title"
          className="text-base font-semibold text-gray-900"
        >
          Billing setup
        </h2>
        <span className="rounded-md bg-brand-light px-2.5 py-1 text-xs font-semibold text-brand-dark">
          Planned
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-gray-600">
        Billing has a place in Settings, but plan pricing, billing periods, and
        payment setup have not been finalized. No payment method, subscription
        change, or charge can be made from this page.
      </p>
    </section>
  </div>
);

export default SettingsBilling;
