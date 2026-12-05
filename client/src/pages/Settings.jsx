import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

let deferredInstallPrompt = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    window.dispatchEvent(new Event("storewise-install-prompt-available"));
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    window.dispatchEvent(new Event("storewise-app-installed"));
  });
}

const settingsLinks = [
  {
    to: "/settings/business",
    title: "Business Details",
    description:
      "Name, category, contact info, and address — shown on your receipts and invoices.",
  },
  {
    to: "/settings/receipts",
    title: "Receipt Branding",
    description:
      "Customize the footer message shown on your shared receipts and invoices.",
  },
  {
    to: "/settings/account",
    title: "Account",
    description: "Update your name and phone number, or change your password.",
  },
  {
    to: "/settings/billing",
    title: "Billing",
    description:
      "Plan and payment settings. Billing details are still being planned.",
    status: "Planned",
  },
];

const Settings = () => {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );
  const [installPrompt, setInstallPrompt] = useState(
    () => deferredInstallPrompt,
  );
  const [isInstalled, setIsInstalled] = useState(
    () =>
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      window.navigator.standalone === true,
  );
  const [installMessage, setInstallMessage] = useState("");

  useEffect(() => {
    const displayMode = window.matchMedia?.("(display-mode: standalone)");
    const refreshInstallPrompt = () => setInstallPrompt(deferredInstallPrompt);
    const markInstalled = () => {
      deferredInstallPrompt = null;
      setInstallPrompt(null);
      setIsInstalled(true);
      setInstallMessage("StoreWise is installed on this device.");
    };
    const refreshDisplayMode = () =>
      setIsInstalled(
        Boolean(displayMode?.matches || window.navigator.standalone === true),
      );

    window.addEventListener(
      "storewise-install-prompt-available",
      refreshInstallPrompt,
    );
    window.addEventListener("storewise-app-installed", markInstalled);
    if (displayMode?.addEventListener)
      displayMode.addEventListener("change", refreshDisplayMode);
    else displayMode?.addListener?.(refreshDisplayMode);

    return () => {
      window.removeEventListener(
        "storewise-install-prompt-available",
        refreshInstallPrompt,
      );
      window.removeEventListener("storewise-app-installed", markInstalled);
      if (displayMode?.removeEventListener)
        displayMode.removeEventListener("change", refreshDisplayMode);
      else displayMode?.removeListener?.(refreshDisplayMode);
    };
  }, []);

  const handleInstallApp = async () => {
    if (isInstalled) return;
    if (!installPrompt) {
      setInstallMessage(
        "If your browser supports installation, open its menu and choose Install app or Add to Home screen. On iPhone or iPad, use Safari's Share menu and choose Add to Home Screen.",
      );
      return;
    }

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        setIsInstalled(true);
        setInstallMessage("StoreWise was added to your device.");
      } else {
        setInstallMessage("Installation was canceled.");
      }
    } catch {
      setInstallMessage(
        "Your browser could not start installation. Open its menu and choose Install app or Add to Home screen.",
      );
    } finally {
      deferredInstallPrompt = null;
      setInstallPrompt(null);
    }
  };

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
      <section
        className="surface-card mb-5 p-4 sm:p-5"
        aria-labelledby="install-app-title"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2
              id="install-app-title"
              className="text-base font-semibold text-gray-900"
            >
              Install App
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Add StoreWise to your device for quicker access. Installation
              options depend on your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={handleInstallApp}
            disabled={isInstalled}
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isInstalled ? "Already installed" : "Install app"}
          </button>
        </div>
        {installMessage && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 text-sm text-gray-600"
          >
            {installMessage}
          </p>
        )}
      </section>
      <section
        className="settings-appearance-card surface-card mb-5 p-4 sm:p-5"
        aria-labelledby="appearance-title"
      >
        <h2
          id="appearance-title"
          className="text-base font-semibold text-gray-900"
        >
          Appearance
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Choose light or dark mode. Your preference is saved on this device.
        </p>
        <div
          className="settings-theme-toggle mt-4"
          role="group"
          aria-label="Appearance mode"
        >
          <button
            type="button"
            className="settings-theme-option"
            aria-pressed={theme === "light"}
            onClick={() => chooseTheme("light")}
          >
            Light
          </button>
          <button
            type="button"
            className="settings-theme-option"
            aria-pressed={theme === "dark"}
            onClick={() => chooseTheme("dark")}
          >
            Dark
          </button>
        </div>
      </section>
      <div className="flex flex-col gap-3">
        {settingsLinks.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="block bg-white border border-gray-200 rounded-lg p-4 hover:border-brand transition-colors"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium text-gray-900">{item.title}</p>
              {item.status && (
                <span className="rounded-md bg-brand-light px-2 py-1 text-xs font-semibold text-brand-dark">
                  {item.status}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1">{item.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Settings;
