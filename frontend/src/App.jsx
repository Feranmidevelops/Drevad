
import { Routes, Route } from "react-router-dom";
import OrderTrackingPage from "./pages/OrderTracking";
import OrderConfirmationPage from "./pages/OrderConfirmation";
import CheckoutPaymentPage from "./pages/CheckOutPaymentPage";
import CheckoutPage from "./pages/Carts";
import ProductDetailPage from "./pages/ProductDetails";
import ElectronicsPage from "./pages/ElectronicsPage";
import HomePage from "./pages/HomePage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/product/:id" element={<ProductDetailPage />} />
      <Route path="/electronics" element={<ElectronicsPage />} />
      <Route path="/cart" element={<CheckoutPage />} />
      <Route path="/checkout" element={<CheckoutPaymentPage />} />
      <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
      <Route path="/track-order" element={<OrderTrackingPage />} />
    </Routes>
  );
}

export default App;