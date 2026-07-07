import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import Header from '../components/Header';
import { api } from '../lib/api';

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-teal-100 text-teal-700',
  cancelled: 'bg-gray-200 text-gray-600',
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders').then(({ orders }) => setOrders(orders)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center text-sm text-gray-600">
            <Link to="/" className="text-teal-600 hover:text-teal-700">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">My Orders</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

        {loading && <p className="text-gray-500">Loading orders…</p>}

        {!loading && orders.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 mb-4">You haven't placed any orders yet.</p>
            <Link to="/" className="text-teal-600 hover:text-teal-700 font-medium">
              Start shopping
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-mono text-xs text-gray-500 mb-1">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p className="text-sm text-gray-600">
                    Placed {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[order.status]}`}>
                  {order.status}
                </span>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  {order.items.length} item{order.items.length === 1 ? '' : 's'} · ${Number(order.total).toFixed(2)}
                </p>
                <div className="space-x-4">
                  <Link to={`/track-order/${order.id}`} className="text-teal-600 hover:text-teal-700 text-sm font-medium">
                    Track order
                  </Link>
                  <Link to={`/order-confirmation/${order.id}`} className="text-teal-600 hover:text-teal-700 text-sm font-medium">
                    View details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
