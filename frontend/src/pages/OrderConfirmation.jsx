import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Check, Package, Truck, CheckCircle2, Mail } from 'lucide-react';
import Header from '../components/Header';
import { api } from '../lib/api';

export default function OrderConfirmationPage() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('loading');

  const fetchOrder = () =>
    api
      .get(`/orders/${orderId}`)
      .then(({ order }) => {
        setOrder(order);
        setStatus('success');
      })
      .catch(() => setStatus('error'));

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  if (status !== 'success') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {status === 'error' ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center max-w-md">
              <p className="text-red-700 mb-3">Couldn't load this order. Please check your connection.</p>
              <button
                onClick={() => {
                  setStatus('loading');
                  fetchOrder();
                }}
                className="press bg-white border border-red-300 text-red-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-red-50"
              >
                Try again
              </button>
            </div>
          ) : (
            <p className="text-gray-600">Loading order…</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center text-sm text-gray-600">
            <Link to="/" className="text-teal-600 hover:text-teal-700">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Order Confirmation</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
                <div className="ml-3 w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {order.items.length}
                </div>
              </div>

              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between pb-4 border-b border-gray-200 last:border-0">
                    <div>
                      <h3 className="text-base font-semibold text-gray-900 mb-1">{item.product_name}</h3>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-lg font-bold text-gray-900">
                      ₦{(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Delivery Information</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p className="font-semibold text-gray-900">{order.delivery_name}</p>
                <p>{order.delivery_phone}</p>
                <p>{order.delivery_address}</p>
                <p>{order.delivery_email}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
                  <Check className="w-8 h-8 text-teal-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 text-center mb-1">Order Confirmed</h3>
              <p className="text-gray-600 text-center text-sm mb-6">Thank you for your order!</p>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Sub Total</span>
                  <span className="font-medium text-gray-900">₦{order.subtotal.toFixed(2)}</span>
                </div>
                {Number(order.discount) > 0 && (
                  <div className="flex justify-between text-sm text-teal-700">
                    <span>Discount {order.coupon_code && `(${order.coupon_code})`}</span>
                    <span className="font-medium">-₦{Number(order.discount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax</span>
                  <span className="font-medium text-gray-900">₦{order.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className="font-medium text-gray-900">₦{order.shipping.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between text-base font-bold text-gray-900 pt-4 border-t border-gray-200 mb-6">
                <span>Total</span>
                <span>₦{order.total.toFixed(2)}</span>
              </div>

              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-900 mb-1">Payment method</h4>
                <p className="text-sm text-gray-700 capitalize">
                  {order.payment_method === 'card' ? 'Debit/Credit Card' : 'Pay on Delivery'}
                </p>
                {order.payment_method === 'card' && order.payment_status !== 'paid' && (
                  <p className={`text-sm mt-1 ${order.payment_status === 'failed' ? 'text-red-600' : 'text-amber-600'}`}>
                    {order.payment_status === 'failed' ? 'Payment failed' : 'Payment pending confirmation'}
                  </p>
                )}
              </div>

              <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
                <Mail className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-teal-900">
                  Order #{order.id.slice(0, 8).toUpperCase()} has been placed. Track its progress any time.
                </p>
              </div>

              <div className="flex items-center justify-between relative mb-6">
                <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 -z-10" />
                <div className="flex flex-col items-center flex-1">
                  <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center mb-2">
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-xs font-semibold text-gray-900">Ordered</p>
                </div>
                <div className="flex flex-col items-center flex-1">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                    <Package className="w-5 h-5 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-500">Processing</p>
                </div>
                <div className="flex flex-col items-center flex-1">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                    <Truck className="w-5 h-5 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-500">Delivered</p>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => navigate(`/track-order/${order.id}`)}
                  className="press w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-lg font-medium transition-colors"
                >
                  Track your order
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="press w-full border-2 border-gray-300 text-gray-700 hover:bg-gray-50 py-3 rounded-lg font-medium transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-gray-900 text-gray-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="border-t border-gray-800 pt-8">
            <p className="text-center text-gray-500 text-sm">© 2023 Rayna. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
