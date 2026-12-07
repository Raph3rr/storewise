import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import BrandLockup from "../common/BrandLockup.jsx";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/purchases", label: "Purchases" },
  { to: "/products", label: "Products" },
  { to: "/customers", label: "Customers" },
  { to: "/sales", label: "Sales" },
  { to: "/receipts", label: "Receipts" },
  { to: "/expenses", label: "Expenses" },
  { to: "/activity", label: "Activity History" },
  { to: "/analytics", label: "Analytics" },
  { to: "/storefront", label: "Storefront" },
  { to: "/settings", label: "Settings" },
];

const MenuIcon = ({ close = false }) =>
  close ? (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  ) : (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const accountName =
    user?.name?.trim() ||
    user?.businessName?.trim() ||
    user?.email ||
    "Account";
  const closeSidebar = () => setSidebarOpen(false);

  useEffect(() => {
    // Each new application route starts at the top, regardless of the
    // previous page's scroll position.
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleLogout = async () => {
    closeSidebar();
    await logout();
    navigate("/login");
  };

  return (
    <div className="app-frame flex w-full flex-col overflow-x-clip md:flex-row">
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 md:hidden">
        <Link to="/dashboard" aria-label="StoreWise dashboard">
          <BrandLockup compact />
        </Link>
        <button
          onClick={() => setSidebarOpen((open) => !open)}
          aria-label={sidebarOpen ? "Close menu" : "Open menu"}
          aria-expanded={sidebarOpen}
          aria-controls="mobile-navigation"
          className="rounded-md p-2 text-gray-700"
        >
          <MenuIcon close={sidebarOpen} />
        </button>
      </header>

      {sidebarOpen && (
        <button
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={closeSidebar}
          aria-label="Close navigation overlay"
        />
      )}

      <aside
        id="mobile-navigation"
        className={`app-sidebar fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto p-5 pt-20 transition-transform duration-200 md:static md:w-60 md:translate-x-0 md:pt-5 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-9 hidden items-center justify-between md:flex">
          <Link
            to="/dashboard"
            onClick={closeSidebar}
            aria-label="StoreWise dashboard"
          >
            <BrandLockup light slogan />
          </Link>
        </div>

        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.14em] text-white/45">
          Workspace
        </p>
        <nav className="flex flex-col gap-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.to ||
              (item.to === "/purchases" &&
                location.pathname.startsWith("/purchases/")) ||
              (item.to === "/sales" &&
                location.pathname.startsWith("/sales/"));
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeSidebar}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-md px-3 py-2.5 text-sm transition-colors ${isActive ? "bg-white/10 font-semibold text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/10 pt-4">
          <section
            aria-label="Your account"
            className="rounded-xl border border-white/15 bg-white/[0.06] p-4"
          >
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[.12em] text-blue-200">
              Your account
            </p>
            <p className="text-xs text-white/60">Signed in as</p>
            <p
              className="mt-0.5 truncate text-sm font-semibold text-white"
              title={accountName}
            >
              {accountName}
            </p>
            {user?.email && user.email !== accountName && (
              <p
                className="mt-0.5 break-all text-xs text-white/55"
                title={user.email}
              >
                {user.email}
              </p>
            )}
            <button
              onClick={handleLogout}
              className="mt-3 w-full rounded-md border border-white/20 px-3 py-2 text-center text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              Log out
            </button>
          </section>
        </div>
      </aside>

      <main className="app-content relative min-h-[calc(100vh-52px)] flex-1 overflow-x-hidden md:min-h-screen">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
