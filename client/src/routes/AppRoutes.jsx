import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "../components/auth/ProtectedRoute.jsx";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";

import Landing from "../pages/Landing.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Onboarding from "../pages/Onboarding.jsx";
import PublicReceipt from "../pages/PublicReceipt.jsx";

import Dashboard from "../pages/Dashboard.jsx";
import Products from "../pages/Products.jsx";
import ProductForm from "../pages/ProductForm.jsx";
import Purchases from "../pages/Purchases.jsx";
import PurchaseForm from "../pages/PurchaseForm.jsx";
import Customers from "../pages/Customers.jsx";
import CustomerDetail from "../pages/CustomerDetail.jsx";
import Sales from "../pages/Sales.jsx";
import NewSale from "../pages/NewSale.jsx";
import SaleDetail from "../pages/SaleDetail.jsx";
import Receipts from "../pages/Receipts.jsx";
import ReceiptDetail from "../pages/ReceiptDetail.jsx";
import Invoices from "../pages/Invoices.jsx";
import InvoiceForm from "../pages/InvoiceForm.jsx";
import InvoiceDetail from "../pages/InvoiceDetail.jsx";
import Settings from "../pages/Settings.jsx";
import SettingsBusiness from "../pages/SettingsBusiness.jsx";
import SettingsReceipts from "../pages/SettingsReceipts.jsx";
import SettingsAccount from "../pages/SettingsAccount.jsx";
import SettingsBilling from "../pages/SettingsBilling.jsx";
import Storefront from "../pages/Storefront.jsx";
import PublicStorefront from "../pages/PublicStorefront.jsx";
import NotFound from "../pages/NotFound.jsx";
import Maintenance from "../pages/Maintenance.jsx";
import Expenses from "../pages/Expenses.jsx";
import Analytics from "../pages/Analytics.jsx";

const AppRoutes = () => {
  const maintenanceMode = import.meta.env.VITE_MAINTENANCE_MODE === "true";
  if (maintenanceMode) return <Maintenance />;

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/receipt/:token" element={<PublicReceipt />} />
      <Route path="/invoice/:token" element={<InvoiceDetail />} />
      <Route path="/store/:slug" element={<PublicStorefront />} />

      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/products" element={<Products />} />
        <Route
          path="/products/new"
          element={<Navigate to="/purchases/new" replace />}
        />
        <Route path="/products/:id/edit" element={<ProductForm />} />
        <Route path="/purchases" element={<Purchases />} />
        <Route path="/purchases/new" element={<PurchaseForm />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/:id" element={<CustomerDetail />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/sales/new" element={<NewSale />} />
        <Route path="/sales/:id" element={<SaleDetail />} />
        <Route path="/receipts" element={<Receipts />} />
        <Route path="/receipts/:id" element={<ReceiptDetail />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/invoices/new" element={<InvoiceForm />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/business" element={<SettingsBusiness />} />
        <Route path="/settings/receipts" element={<SettingsReceipts />} />
        <Route path="/settings/account" element={<SettingsAccount />} />
        <Route path="/settings/billing" element={<SettingsBilling />} />
        <Route path="/storefront" element={<Storefront />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
