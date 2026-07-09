import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, Plus, X, ChevronLeft, ChevronRight, Search, Upload, Percent, ArrowLeft, FileUp } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';

const PAGE_SIZE = 20;

const EMPTY_FORM = { name: '', description: '', price: '', quantity: '', category: '', image_url: '' };
const EMPTY_SPEC_ROWS = [{ key: '', value: '' }];

function specsToRows(specifications) {
  const entries = Object.entries(specifications || {});
  return entries.length > 0 ? entries.map(([key, value]) => ({ key, value })) : EMPTY_SPEC_ROWS;
}

function rowsToSpecs(rows) {
  return Object.fromEntries(
    rows.filter((row) => row.key.trim() !== '').map((row) => [row.key.trim(), row.value])
  );
}

export default function AdminProducts() {
  const { user } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [products, setProducts] = useState([]);
  const [deletingId, setDeletingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [specRows, setSpecRows] = useState(EMPTY_SPEC_ROWS);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkPercent, setBulkPercent] = useState('');
  const [bulkError, setBulkError] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);

  const fetchProducts = () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: PAGE_SIZE });
    if (search) params.set('search', search);
    return api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        setProducts(res.products);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setSelectedIds(new Set());
      })
      .finally(() => setLoading(false));
  };
  const loadProducts = fetchProducts;

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const updateSpecRow = (index, field, value) => {
    setSpecRows((rows) => rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  };
  const addSpecRow = () => setSpecRows((rows) => [...rows, { key: '', value: '' }]);
  const removeSpecRow = (index) => setSpecRows((rows) => rows.filter((_, i) => i !== index));

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSpecRows(EMPTY_SPEC_ROWS);
    setError('');
    setShowForm(true);
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      quantity: product.quantity,
      category: product.category || '',
      image_url: product.image_url || '',
    });
    setSpecRows(specsToRows(product.specifications));
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const payload = {
      name: form.name,
      description: form.description || undefined,
      price: Number(form.price),
      quantity: Number(form.quantity),
      category: form.category || undefined,
      image_url: form.image_url || undefined,
      specifications: rowsToSpecs(specRows),
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setShowForm(false);
      loadProducts();
      toast.success(editingId ? 'Product updated' : 'Product created');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (deletingId) return;
    if (!(await confirm({ message: 'Delete this product?', confirmLabel: 'Delete', danger: true }))) return;
    setDeletingId(id);
    try {
      await api.delete(`/products/${id}`);
      loadProducts();
      toast.success('Product deleted');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not delete product. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { url } = await api.upload('/uploads/product-image', formData);
      setForm((f) => ({ ...f, image_url: url }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) => (prev.size === products.length ? new Set() : new Set(products.map((p) => p.id))));
  };

  const handleBulkDelete = async () => {
    if (!(await confirm({ message: `Delete ${selectedIds.size} selected product(s)?`, confirmLabel: 'Delete', danger: true }))) return;
    setBulkBusy(true);
    setBulkError('');
    try {
      await api.post('/products/bulk-delete', { ids: Array.from(selectedIds) });
      loadProducts();
      toast.success(`${selectedIds.size} product(s) deleted`);
    } catch (err) {
      setBulkError(err instanceof ApiError ? err.message : 'Bulk delete failed. Please try again.');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkAdjustPrice = async () => {
    const percent = Number(bulkPercent);
    if (!Number.isFinite(percent) || percent === 0) {
      setBulkError('Enter a non-zero percentage (e.g. 10 or -15).');
      return;
    }
    setBulkBusy(true);
    setBulkError('');
    try {
      const { updated } = await api.post('/products/bulk-adjust-price', { ids: Array.from(selectedIds), percent });
      setBulkPercent('');
      loadProducts();
      toast.success(`Updated price on ${updated} product(s)`);
    } catch (err) {
      setBulkError(err instanceof ApiError ? err.message : 'Bulk price update failed. Please try again.');
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div>
      <Link to="/admin" className="text-sm text-gray-500 hover:text-teal-600 flex items-center gap-1 mb-2">
        <ArrowLeft className="w-4 h-4" />
        Back to dashboard
      </Link>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <div className="flex items-center gap-2 sm:gap-3">
          {user?.role === 'super_admin' && (
            <Link
              to="/admin/products/import"
              className="press flex items-center gap-1.5 sm:gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 sm:px-4 sm:py-2 rounded-md font-medium text-xs sm:text-sm whitespace-nowrap"
            >
              <FileUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Import CSV</span>
            </Link>
          )}
          <button
            onClick={startCreate}
            className="press flex items-center gap-1.5 sm:gap-2 bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-md font-medium text-xs sm:text-sm whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6 mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Edit Product' : 'New Product'}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="press text-gray-400 hover:text-gray-600 p-1">
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">{error}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (₦)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="price"
                required
                value={form.price}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity in stock</label>
              <input
                type="number"
                min="0"
                name="quantity"
                required
                value={form.quantity}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
              <div className="flex items-center space-x-3 mb-2">
                {form.image_url && (
                  <img src={form.image_url} alt="Preview" className="w-16 h-16 object-cover rounded-md border border-gray-200" />
                )}
                <label className="flex items-center space-x-2 text-sm text-teal-600 hover:text-teal-700 font-medium cursor-pointer border border-teal-600 rounded-md px-3 py-2">
                  <Upload className="w-4 h-4" />
                  <span>{uploading ? 'Uploading…' : 'Upload image'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImageFileChange} disabled={uploading} className="hidden" />
                </label>
              </div>
              <input
                name="image_url"
                placeholder="Or paste an image URL"
                value={form.image_url}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Specifications</label>
              <div className="space-y-2">
                {specRows.map((row, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      placeholder="e.g. Display"
                      value={row.key}
                      onChange={(e) => updateSpecRow(index, 'key', e.target.value)}
                      className="w-1/3 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <input
                      placeholder="e.g. 6.7-inch OLED"
                      value={row.value}
                      onChange={(e) => updateSpecRow(index, 'value', e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeSpecRow(index)}
                      className="press text-gray-400 hover:text-red-600 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addSpecRow}
                className="press mt-2 text-sm text-teal-600 hover:text-teal-700 font-medium"
              >
                + Add specification
              </button>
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

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products…"
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <p className="text-sm text-gray-500">{loading ? 'Loading…' : `${total} product${total === 1 ? '' : 's'}`}</p>
      </div>

      {selectedIds.size > 0 && (
        <div className="bg-teal-50 border border-teal-200 rounded-lg px-4 py-3 mb-4 flex items-center flex-wrap gap-3">
          <span className="text-sm font-medium text-teal-900">{selectedIds.size} selected</span>
          {bulkError && <span className="text-sm text-red-600">{bulkError}</span>}
          <div className="flex items-center space-x-2 ml-auto">
            <div className="relative">
              <Percent className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 10 or -15"
                value={bulkPercent}
                onChange={(e) => setBulkPercent(e.target.value)}
                className="w-40 pl-7 pr-2 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <button
              onClick={handleBulkAdjustPrice}
              disabled={bulkBusy}
              className="press text-sm bg-white border border-teal-600 text-teal-700 hover:bg-teal-100 disabled:opacity-60 px-3 py-1.5 rounded-md font-medium"
            >
              Adjust price
            </button>
            <button
              onClick={handleBulkDelete}
              disabled={bulkBusy}
              className="press text-sm bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-3 py-1.5 rounded-md font-medium"
            >
              Delete selected
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium w-8">
                <input
                  type="checkbox"
                  checked={products.length > 0 && selectedIds.size === products.length}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300"
                />
              </th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">Loading…</td></tr>
            )}
            {!loading && products.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">No products yet.</td></tr>
            )}
            {products.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(product.id)}
                    onChange={() => toggleSelect(product.id)}
                    className="rounded border-gray-300"
                  />
                </td>
                <td className="px-4 py-3 font-medium text-gray-900">{product.name}</td>
                <td className="px-4 py-3 text-gray-600">{product.category || '—'}</td>
                <td className="px-4 py-3 text-gray-900">₦{Number(product.price).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={product.quantity === 0 ? 'text-red-600 font-medium' : 'text-gray-900'}>
                    {product.quantity}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => startEdit(product)} className="press text-gray-500 hover:text-teal-600 inline-flex p-1">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    disabled={deletingId === product.id}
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

      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-4 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="press px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 flex items-center space-x-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
          <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="press px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 flex items-center space-x-1"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
