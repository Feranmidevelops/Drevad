
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import { api, ApiError } from '../lib/api';
import { useCart } from '../context/CartContext';
import { loadPaystackScript, openPaystackPopup } from '../lib/paystack';

export default function CheckoutPaymentPage() {
  const navigate = useNavigate();
  const { cart, refreshCart, coupon, discount, discountedTax, discountedTotal } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reconcileOrderId, setReconcileOrderId] = useState(null);
  const [reconciling, setReconciling] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    address: '',
    cityTown: '',
    zipCode: '',
    mobileNumber: '',
    emailAddress: '',
  });

  const { items, subtotal, shipping } = cart;

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // A failed /payments/verify call doesn't necessarily mean the charge
  // failed - the request can drop on the way back after the server already
  // settled it. Re-fetching the order's real payment_status is the only way
  // to tell the difference between "actually failed" and "we just lost the
  // response", so a lost response never strands a shopper who was charged.
  const checkPaymentStatus = async (orderId) => {
    try {
      const { order } = await api.get(`/orders/${orderId}`);
      return order.payment_status;
    } catch {
      return null;
    }
  };

  const handleCheckStatus = async () => {
    if (!reconcileOrderId) return;
    setReconciling(true);
    try {
      const status = await checkPaymentStatus(reconcileOrderId);
      if (status === 'paid') {
        navigate(`/order-confirmation/${reconcileOrderId}`);
        return;
      }
      setError('Still not confirmed. If you were charged, this will resolve automatically shortly - otherwise please try again.');
    } finally {
      setReconciling(false);
    }
  };

  // The Paystack popup collects card details itself - our form never sees
  // them. The amount it charges always comes from /payments/initialize's
  // response, which derives it from the order's own server-stored total.
  const payWithPaystack = (orderId) =>
    new Promise((resolve, reject) => {
      api
        .post('/payments/initialize', { orderId })
        .then((init) => loadPaystackScript().then(() => init))
        .then((init) => {
          openPaystackPopup({
            publicKey: init.publicKey,
            email: init.email,
            amount: init.amount,
            currency: init.currency,
            reference: init.reference,
            onSuccess: (reference) => {
              api
                .post('/payments/verify', { reference })
                .then(() => {
                  navigate(`/order-confirmation/${orderId}`);
                  resolve();
                })
                .catch(async () => {
                  const status = await checkPaymentStatus(orderId);
                  if (status === 'paid') {
                    navigate(`/order-confirmation/${orderId}`);
                    resolve();
                    return;
                  }
                  setError('Payment could not be confirmed. Check below before trying again.');
                  setReconcileOrderId(orderId);
                  resolve();
                });
            },
            onClose: () => {
              // Popup dismissed without paying - release the stock reserved
              // at order creation instead of leaving it stranded.
              api.post(`/orders/${orderId}/cancel`).catch(() => {});
              setError('Payment was not completed, so the order was cancelled. Please try again.');
              resolve();
            },
          });
        })
        .catch(reject);
    });

  const handlePay = async () => {
    setError('');
    setReconcileOrderId(null);
    setSubmitting(true);
    try {
      const { order } = await api.post('/orders', {
        deliveryName: `${formData.firstName} ${formData.lastName}`.trim(),
        deliveryPhone: formData.mobileNumber,
        deliveryAddress: `${formData.address}, ${formData.cityTown} ${formData.zipCode}`.trim(),
        deliveryEmail: formData.emailAddress,
        paymentMethod,
        couponCode: coupon?.code,
      });
      await refreshCart();

      if (paymentMethod === 'card') {
        await payWithPaystack(order.id);
      } else {
        navigate(`/order-confirmation/${order.id}`);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center text-sm text-gray-600">
            <Link to="/" className="text-teal-600 hover:text-teal-700">Home</Link>
            <span className="mx-2">/</span>
            <Link to="/cart" className="text-teal-600 hover:text-teal-700">Cart</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Checkout</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section - Order Summary & Delivery Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
                <div className="ml-3 w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {items.length}
                </div>
              </div>

              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between pb-4 border-b border-gray-200 last:border-0">
                    <div className="flex items-center space-x-4">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-1">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <div className="text-lg font-bold text-gray-900">
                      ₦{item.lineTotal.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Information */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Delivery Information</h3>

              <div className="space-y-4">
                {/* First Name & Last Name */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      placeholder="Placeholder"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      placeholder="Placeholder"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    placeholder="Placeholder"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                {/* City/Town & Zip Code */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City/Town
                    </label>
                    <input
                      type="text"
                      name="cityTown"
                      placeholder="Placeholder"
                      value={formData.cityTown}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Zip Code
                    </label>
                    <input
                      type="text"
                      name="zipCode"
                      placeholder="Placeholder"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Mobile Number & Email */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      name="mobileNumber"
                      placeholder="Placeholder"
                      value={formData.mobileNumber}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email address
                    </label>
                    <input
                      type="email"
                      name="emailAddress"
                      placeholder="Placeholder"
                      value={formData.emailAddress}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section - Payment Information */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Payment Information</h3>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">
                  <p>{error}</p>
                  {reconcileOrderId && (
                    <button
                      onClick={handleCheckStatus}
                      disabled={reconciling}
                      className="press mt-2 text-red-700 underline font-medium disabled:opacity-60"
                    >
                      {reconciling ? 'Checking…' : 'Check payment status'}
                    </button>
                  )}
                </div>
              )}

              {/* Pay With */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Pay With
                </label>
                <div className="space-y-2">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-4 h-4 text-teal-600 border-gray-300 focus:ring-teal-500"
                    />
                    <span className="ml-3 text-sm text-gray-900">Debit or Credit Card</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="delivery"
                      checked={paymentMethod === 'delivery'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-4 h-4 text-teal-600 border-gray-300 focus:ring-teal-500"
                    />
                    <span className="ml-3 text-sm text-gray-900">Pay on Delivery</span>
                  </label>
                </div>
              </div>

              {paymentMethod === 'card' && (
                <div className="mb-6 bg-teal-50 border border-teal-200 rounded-md px-4 py-3 text-sm text-teal-900">
                  You'll enter your card details securely via Paystack in the next step.
                </div>
              )}

              {/* Price Summary */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Sub Total</span>
                  <span className="font-medium text-gray-900">₦{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-teal-700">
                    <span>Discount {coupon && `(${coupon.code})`}</span>
                    <span className="font-medium">-₦{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax (10%)</span>
                  <span className="font-medium text-gray-900">₦{discountedTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className="font-medium text-gray-900">₦{shipping.toFixed(2)}</span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between text-base font-bold text-gray-900 pt-4 border-t border-gray-200 mb-6">
                <span>Total</span>
                <span>₦{discountedTotal.toFixed(2)}</span>
              </div>

              {/* Pay Button */}
              <button
                onClick={handlePay}
                disabled={submitting || items.length === 0}
                className="press w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-3 rounded-md font-medium transition-colors"
              >
                {submitting ? 'Processing…' : `Pay ₦${discountedTotal.toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="border-t border-gray-800 pt-8">
            <p className="text-center text-gray-500 text-sm">
              © 2023 Rayna. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
