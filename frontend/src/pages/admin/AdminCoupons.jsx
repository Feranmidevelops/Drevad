import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Pencil, X, ArrowLeft } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';

const EMPTY_FORM = {
  code: '',
  description: '',
  discountType: 'percent',
  discountValue: '',
  minOrderAmount: '0',
  maxUses: '',
  expiresAt: '',
  active: true,
};

function toPayload(form) {
  return {
    code: form.code,
    description: form.description || undefined,
    discountType: form.discountType,
    discountValue: Number(form.discountValue),
    minOrderAmount: Number(form.minOrderAmount || 0),
    maxUses: form.maxUses === '' ? null : Number(form.maxUses),
    expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
    active: form.active,
  };
}

export default function AdminCoupons() {
  const toast = useToast();
  const confirm = useConfirm();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const loadCoupons = () => {
    setLoading(true);
    api.get('/coupons').then(({ coupons }) => setCoupons(coupons)).finally(() => setLoading(false));
  };

  useEffect(() => {
    api.get('/coupons').then(({ coupons }) => setCoupons(coupons)).finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowForm(true);
  };

  const startEdit = (coupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      description: coupon.description || '',
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
      minOrderAmount: coupon.min_order_amount,
      maxUses: coupon.max_uses ?? '',
      expiresAt: coupon.expires_at ? coupon.expires_at.slice(0, 10) : '',
      active: coupon.active,
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = toPayload(form);
      if (editingId) {
        await api.put(`/coupons/${editingId}`, payload);
      } else {
        await api.post('/coupons', payload);
      }
      setShowForm(false);
      loadCoupons();
      toast.success(editingId ? 'Coupon updated' : 'Coupon created');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (deletingId) return;
    if (!(await confirm({ message: 'Delete this coupon?', confirmLabel: 'Delete', danger: true }))) return;
    setDeletingId(id);
    try {
      await api.delete(`/coupons/${id}`);
      loadCoupons();
      toast.success('Coupon deleted');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not delete coupon. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleActive = async (coupon) => {
    if (togglingId) return;
    setTogglingId(coupon.id);
    try {
      await api.put(`/coupons/${coupon.id}`, { active: !coupon.active });
      loadCoupons();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not update coupon. Please try again.');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div>
      <Link to="/admin" className="text-sm text-gray-500 hover:text-teal-600 flex items-center gap-1 mb-2">
        <ArrowLeft className="w-4 h-4" />
        Back to dashboard
      </Link>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Coupons</h1>
        <button
          onClick={startCreate}
          className="press flex items-center space-x-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>New Coupon</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6 mb-6 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Edit Coupon' : 'New Coupon'}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="press text-gray-400 hover:text-gray-600 p-1">
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">{error}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
              <input
                name="code"
                required
                value={form.code}
                onChange={handleChange}
                placeholder="e.g. SAVE10"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 uppercase"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                name="description"
                value={form.description}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discount type</label>
              <select
                name="discountType"
                value={form.discountType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="percent">Percent off</option>
                <option value="fixed">Fixed amount off</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Discount value {form.discountType === 'percent' ? '(%)' : '(₦)'}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                name="discountValue"
                value={form.discountValue}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Minimum order amount (₦)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="minOrderAmount"
                value={form.minOrderAmount}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max uses (blank = unlimited)</label>
              <input
                type="number"
                min="1"
                name="maxUses"
                value={form.maxUses}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expires on (blank = never)</label>
              <input
                type="date"
                name="expiresAt"
                value={form.expiresAt}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div className="flex items-center space-x-2 mt-6">
              <input
                type="checkbox"
                id="active"
                name="active"
                checked={form.active}
                onChange={handleChange}
                className="rounded border-gray-300"
              />
              <label htmlFor="active" className="text-sm font-medium text-gray-700">Active</label>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              disabled={submitting}
              className="press bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white px-6 py-2 rounded-md font-medium"
            >
              {submitting ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="press border border-gray-300 text-gray-700 px-6 py-2 rounded-md font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Discount</th>
              <th className="px-4 py-3 font-medium">Min order</th>
              <th className="px-4 py-3 font-medium">Uses</th>
              <th className="px-4 py-3 font-medium">Expires</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-500">Loading…</td></tr>
            )}
            {!loading && coupons.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-500">No coupons yet.</td></tr>
            )}
            {coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td className="px-4 py-3 font-mono font-medium text-gray-900">{coupon.code}</td>
                <td className="px-4 py-3 text-gray-600">
                  {coupon.discount_type === 'percent' ? `${Number(coupon.discount_value)}%` : `₦${Number(coupon.discount_value).toFixed(2)}`}
                </td>
                <td className="px-4 py-3 text-gray-600">₦{Number(coupon.min_order_amount).toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-600">
                  {coupon.times_used}{coupon.max_uses !== null ? ` / ${coupon.max_uses}` : ''}
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString() : 'Never'}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleActive(coupon)}
                    disabled={togglingId === coupon.id}
                    className={`press px-2 py-1 rounded-full text-xs font-medium disabled:opacity-50 ${
                      coupon.active ? 'bg-teal-100 text-teal-700' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {coupon.active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => startEdit(coupon)} className="press text-gray-500 hover:text-teal-600 inline-flex p-1">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(coupon.id)}
                    disabled={deletingId === coupon.id}
                    className="press text-gray-500 hover:text-red-600 inline-flex p-1 disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
