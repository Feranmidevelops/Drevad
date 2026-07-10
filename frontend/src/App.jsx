
import { Routes, Route } from "react-router-dom";
import OrderTrackingPage from "./pages/OrderTracking";
import OrderConfirmationPage from "./pages/OrderConfirmation";
import CheckoutPaymentPage from "./pages/CheckOutPaymentPage";
import CheckoutPage from "./pages/Carts";
import ProductDetailPage from "./pages/ProductDetails";
import ElectronicsPage from "./pages/ElectronicsPage";
import FashionPage from "./pages/FashionPage";
import GroceriesPage from "./pages/GroceriesPage";
import SearchResultsPage from "./pages/SearchResults";
import MyOrdersPage from "./pages/MyOrders";
import AccountPage from "./pages/Account";
import WishlistPage from "./pages/Wishlist";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/Login";
import SignupPage from "./pages/Signup";
import AdminLoginPage from "./pages/AdminLogin";
import ForgotPasswordPage from "./pages/ForgotPassword";
import ResetPasswordPage from "./pages/ResetPassword";
import AcceptInvitePage from "./pages/AcceptInvite";
import TermsOfServicePage from "./pages/TermsOfService";
import PrivacyPolicyPage from "./pages/PrivacyPolicy";
import RefundPolicyPage from "./pages/RefundPolicy";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminIndex from "./pages/admin/AdminIndex";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminProductImport from "./pages/admin/AdminProductImport";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminInvites from "./pages/admin/AdminInvites";
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import { ProtectedRoute, AdminRoute, SuperAdminRoute, RequireRole } from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/product/:id" element={<ProductDetailPage />} />
      <Route path="/electronics" element={<ElectronicsPage />} />
      <Route path="/fashion" element={<FashionPage />} />
      <Route path="/groceries" element={<GroceriesPage />} />
      <Route path="/search" element={<SearchResultsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/terms" element={<TermsOfServicePage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/refund-policy" element={<RefundPolicyPage />} />
      <Route path="/admin/accept-invite" element={<AcceptInvitePage />} />
      <Route
        path="/cart"
        element={
          <ProtectedRoute>
            <CheckoutPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <CheckoutPaymentPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/order-confirmation/:orderId"
        element={
          <ProtectedRoute>
            <OrderConfirmationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/track-order/:orderId"
        element={
          <ProtectedRoute>
            <OrderTrackingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <MyOrdersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/account"
        element={
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/wishlist"
        element={
          <ProtectedRoute>
            <WishlistPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminIndex />} />
        <Route
          path="products"
          element={
            <RequireRole roles={['super_admin', 'sales_admin']}>
              <AdminProducts />
            </RequireRole>
          }
        />
        <Route
          path="products/import"
          element={
            <RequireRole roles={['super_admin']}>
              <AdminProductImport />
            </RequireRole>
          }
        />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route
          path="analytics"
          element={
            <RequireRole roles={['super_admin', 'finance_admin']}>
              <AdminAnalytics />
            </RequireRole>
          }
        />
        <Route
          path="invites"
          element={
            <SuperAdminRoute>
              <AdminInvites />
            </SuperAdminRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
