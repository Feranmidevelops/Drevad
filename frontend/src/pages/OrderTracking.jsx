import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Clock, Truck, CheckCircle } from 'lucide-react';
import Header from '../components/Header';
import { api } from '../lib/api';

const STEPS = ['pending', 'processing', 'shipped', 'delivered'];
const STEP_LABELS = {
  pending: 'Order confirmed',
  processing: 'Order Processing',
  shipped: 'Order shipped',
  delivered: 'Order Delivered',
};
const STEP_ICONS = {
  pending: CheckCircle2,
  processing: Clock,
  shipped: Truck,
  delivered: CheckCircle,
};

export default function OrderTrackingPage() {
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
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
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

  const isCancelled = order.status === 'cancelled';
  const currentStepIndex = isCancelled ? -1 : STEPS.indexOf(order.status);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center text-sm text-gray-600">
            <Link to="/" className="text-teal-600 hover:text-teal-700">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Order tracking</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gradient-to-r from-teal-600 to-teal-700 rounded-t-xl p-8 text-white">
          <h1 className="text-2xl font-bold mb-2">Order Tracking</h1>
          <p className="text-teal-100">Order #{order.id.slice(0, 8).toUpperCase()}</p>
        </div>

        <div className="bg-white rounded-b-xl shadow-sm">
          <div className="p-8 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1 capitalize">{order.status}</h2>
                <p className="text-sm text-gray-600">Placed {new Date(order.created_at).toLocaleDateString()}</p>
              </div>
              <div className={`flex items-center space-x-2 ${isCancelled ? 'text-red-600' : 'text-teal-600'}`}>
                <CheckCircle className="w-5 h-5" />
                <span className="font-semibold">{isCancelled ? 'Cancelled' : 'On Track'}</span>
              </div>
            </div>
          </div>

          {!isCancelled && (
            <div className="p-8 border-b border-gray-200">
              <div className="flex items-center justify-between relative">
                <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 -z-10" />
                <div
                  className="absolute top-6 left-0 h-1 bg-teal-600 -z-10 transition-all"
                  style={{ width: `${(currentStepIndex / (STEPS.length - 1)) * 100}%` }}
                />

                {STEPS.map((step, index) => {
                  const Icon = STEP_ICONS[step];
                  const reached = index <= currentStepIndex;
                  return (
                    <div key={step} className="flex flex-col items-center flex-1">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${reached ? 'bg-teal-600' : 'bg-gray-300'}`}>
                        <Icon className={`w-6 h-6 ${reached ? 'text-white' : 'text-gray-500'}`} />
                      </div>
                      <p className={`text-sm ${reached ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
                        {STEP_LABELS[step]}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="p-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Delivery Information</h3>
            <div className="space-y-1 text-sm text-gray-700">
              <p className="font-semibold text-gray-900">{order.delivery_name}</p>
              <p>{order.delivery_phone}</p>
              <p>{order.delivery_address}</p>
              <p>{order.delivery_email}</p>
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
