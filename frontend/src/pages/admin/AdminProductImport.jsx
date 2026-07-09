import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Upload, FileText } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

export default function AdminProductImport() {
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files?.[0] || null);
    setSummary(null);
    setError('');
  };

  const handleImport = async () => {
    if (!file || importing) return;
    setImporting(true);
    setError('');
    setSummary(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const result = await api.upload('/products/import', formData);
      setSummary(result);
      if (result.importedCount > 0) toast.success(`Imported ${result.importedCount} product(s)`);
      if (result.errorCount === 0) {
        setFile(null);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Import failed. Please try again.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <Link to="/admin/products" className="text-sm text-gray-500 hover:text-teal-600 flex items-center gap-1 mb-2">
        <ArrowLeft className="w-4 h-4" />
        Back to products
      </Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Import products from CSV</h1>

      <div className="bg-white rounded-lg shadow-sm p-6 mb-6 max-w-2xl">
        <h2 className="text-sm font-semibold text-gray-900 mb-2">Expected columns</h2>
        <p className="text-sm text-gray-600 mb-4">
          The first row must be a header row. Column order doesn't matter, and matching is case-insensitive.
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm mb-4">
          <div><span className="font-mono text-gray-900">name</span> <span className="text-gray-500">required</span></div>
          <div><span className="font-mono text-gray-900">price</span> <span className="text-gray-500">required</span></div>
          <div><span className="font-mono text-gray-900">quantity</span> <span className="text-gray-500">required (or "stock")</span></div>
          <div><span className="font-mono text-gray-900">category</span> <span className="text-gray-500">optional</span></div>
          <div><span className="font-mono text-gray-900">sku</span> <span className="text-gray-500">optional, must be unique</span></div>
          <div><span className="font-mono text-gray-900">image_url</span> <span className="text-gray-500">optional</span></div>
          <div><span className="font-mono text-gray-900">description</span> <span className="text-gray-500">optional</span></div>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">{error}</div>
        )}

        <div className="flex items-center space-x-3">
          <label className="flex items-center space-x-2 text-sm text-teal-600 hover:text-teal-700 font-medium cursor-pointer border border-teal-600 rounded-md px-3 py-2">
            <FileText className="w-4 h-4" />
            <span>{file ? file.name : 'Choose CSV file'}</span>
            <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
          </label>
          <button
            onClick={handleImport}
            disabled={!file || importing}
            className="press flex items-center space-x-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white px-4 py-2 rounded-md font-medium"
          >
            <Upload className="w-4 h-4" />
            <span>{importing ? 'Importing…' : 'Import'}</span>
          </button>
        </div>
      </div>

      {summary && (
        <div className="bg-white rounded-lg shadow-sm p-6 max-w-2xl">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Import summary</h2>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div>
              <p className="text-2xl font-bold text-gray-900">{summary.totalRows}</p>
              <p className="text-xs text-gray-500">Total rows</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-teal-600">{summary.importedCount}</p>
              <p className="text-xs text-gray-500">Imported</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{summary.errorCount}</p>
              <p className="text-xs text-gray-500">Errors</p>
            </div>
          </div>

          {summary.errors.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[480px]">
                <thead className="bg-gray-50 text-gray-600 text-left">
                  <tr>
                    <th className="px-3 py-2 font-medium w-20">Row</th>
                    <th className="px-3 py-2 font-medium">Error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {summary.errors.map((e) => (
                    <tr key={e.row}>
                      <td className="px-3 py-2 text-gray-900 font-mono">{e.row}</td>
                      <td className="px-3 py-2 text-gray-600">{e.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
