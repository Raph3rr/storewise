import { useState } from "react";
import { Link } from "react-router-dom";

const settingsLinks = [
  {
    to: "/settings/business",
    title: "Business Details",
    description: "Name, category, contact info, and address — shown on your receipts and invoices.",
  },
  {
    to: "/settings/receipts",
    title: "Receipt Branding",
    description: "Customize the footer message shown on your shared receipts and invoices.",
  },
  {
    to: "/settings/account",
    title: "Account",
    description: "Update your name and phone number, or change your password.",
  },
];

const Settings = () => {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === "dark" ? "dark" : "light");

  const chooseTheme = (nextTheme) => {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem("storewise-theme", nextTheme);
    } catch {
      // Keep the current session usable if browser storage is unavailable.
    }
  };

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-xl font-semibold mb-6">Settings</h1>
      <section className="settings-appearance-card surface-card mb-5 p-4 sm:p-5" aria-labelledby="appearance-title">
        <h2 id="appearance-title" className="text-base font-semibold text-gray-900">Appearance</h2>
        <p className="mt-1 text-sm text-gray-500">Choose light or dark mode. Your preference is saved on this device.</p>
        <div className="settings-theme-toggle mt-4" role="group" aria-label="Appearance mode">
          <button type="button" className="settings-theme-option" aria-pressed={theme === "light"} onClick={() => chooseTheme("light")}>Light</button>
          <button type="button" className="settings-theme-option" aria-pressed={theme === "dark"} onClick={() => chooseTheme("dark")}>Dark</button>
        </div>
      </section>
      <div className="flex flex-col gap-3">
        {settingsLinks.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="block bg-white border border-gray-200 rounded-lg p-4 hover:border-brand transition-colors"
          >
            <p className="font-medium text-gray-900">{item.title}</p>
            <p className="text-sm text-gray-500 mt-1">{item.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Settings;
