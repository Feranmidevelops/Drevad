import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api';

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-teal-100 text-teal-700',
  cancelled: 'bg-gray-200 text-gray-600',
};

function StatTile({ label, value }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-5">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}

function RevenueChart({ data }) {
  const [hovered, setHovered] = useState(null);
  const max = Math.max(1, ...data.map((d) => d.revenue));

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-sm font-semibold text-gray-900 mb-1">Revenue - last 14 days</h2>
      <p className="text-xs text-gray-500 mb-6">Excludes cancelled orders</p>

      <div className="relative h-40 flex items-end gap-1.5 border-b border-gray-100">
        {data.map((d, i) => {
          const heightPct = (d.revenue / max) * 100;
          return (
            <div key={d.date} className="relative flex-1 flex flex-col items-center justify-end h-full">
              {hovered === i && (
                <div className="absolute -top-9 z-10 whitespace-nowrap bg-gray-900 text-white text-xs rounded-md px-2 py-1 pointer-events-none">
                  <span className="font-semibold">₦{d.revenue.toFixed(2)}</span>
                  <span className="text-gray-300 ml-1">{new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                </div>
              )}
              <div
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                tabIndex={0}
                style={{ height: `${Math.max(heightPct, d.revenue > 0 ? 3 : 0)}%` }}
                className={`w-full max-w-[24px] rounded-t transition-colors cursor-pointer ${
                  hovered === i ? 'bg-teal-500' : 'bg-teal-600'
                }`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1.5 mt-2">
        {data.map((d) => (
          <div key={d.date} className="flex-1 text-center text-[10px] text-gray-400">
            {new Date(d.date).toLocaleDateString(undefined, { day: 'numeric' })}
          </div>
        ))}
      </div>
    </div>
  );
}

function TopProducts({ products }) {
  const max = Math.max(1, ...products.map((p) => p.unitsSold));

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-sm font-semibold text-gray-900 mb-4">Top products by units sold</h2>
      {products.length === 0 && <p className="text-sm text-gray-500">No sales yet.</p>}
      <div className="space-y-3">
        {products.map((p) => (
          <div key={p.productId}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-700 truncate pr-2">{p.name}</span>
              <span className="text-gray-900 font-medium">{p.unitsSold}</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-teal-600 rounded-full" style={{ width: `${(p.unitsSold / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LowStock({ products }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center space-x-2 mb-4">
        <AlertTriangle className="w-4 h-4 text-amber-500" />
        <h2 className="text-sm font-semibold text-gray-900">Low stock (5 or fewer)</h2>
      </div>
      {products.length === 0 && <p className="text-sm text-gray-500">Nothing is running low.</p>}
      <div className="space-y-2">
        {products.map((p) => (
          <div key={p.id} className="flex items-center justify-between text-sm">
            <span className="text-gray-700 truncate pr-2">{p.name}</span>
            <span className={`font-medium ${p.quantity === 0 ? 'text-red-600' : 'text-amber-600'}`}>
              {p.quantity} left
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('loading');

  const fetchStats = () =>
    api
      .get('/admin/analytics')
      .then((data) => {
        setStats(data);
        setStatus('success');
      })
      .catch(() => setStatus('error'));

  useEffect(() => {
    fetchStats();
  }, []);

  if (status === 'loading') return <p className="text-gray-500">Loading analytics…</p>;
  if (status === 'error') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center max-w-md">
        <p className="text-red-700 mb-3">Couldn't load analytics. Please check your connection.</p>
        <button
          onClick={() => {
            setStatus('loading');
            fetchStats();
          }}
          className="press bg-white border border-red-300 text-red-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-red-50"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div>
      <Link to="/admin" className="text-sm text-gray-500 hover:text-teal-600 flex items-center gap-1 mb-2">
        <ArrowLeft className="w-4 h-4" />
        Back to dashboard
      </Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Analytics</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatTile label="Total revenue" value={`₦${stats.totalRevenue.toFixed(2)}`} />
        <StatTile label="Total orders" value={stats.totalOrders} />
        <div className="bg-white rounded-lg shadow-sm p-5 col-span-2">
          <p className="text-sm text-gray-500 mb-2">Orders by status</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stats.ordersByStatus).map(([status, count]) => (
              <span key={status} className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-600'}`}>
                {status}: {count}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <RevenueChart data={stats.revenueByDay} />
        <TopProducts products={stats.topProducts} />
      </div>

      <LowStock products={stats.lowStockProducts} />
    </div>
  );
}
