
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
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/Login";
import SignupPage from "./pages/Signup";
import AcceptInvitePage from "./pages/AcceptInvite";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminInvites from "./pages/admin/AdminInvites";
import { ProtectedRoute, AdminRoute, SuperAdminRoute } from "./components/ProtectedRoute";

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
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminProducts />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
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
