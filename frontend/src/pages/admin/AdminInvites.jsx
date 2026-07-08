import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api, ApiError } from '../../lib/api';

export default function AdminInvites() {
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('sales_admin');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastAcceptUrl, setLastAcceptUrl] = useState('');
  const [lastEmailSent, setLastEmailSent] = useState(false);

  const loadInvites = () => {
    setLoading(true);
    api.get('/admin/invites').then(({ invites }) => setInvites(invites)).finally(() => setLoading(false));
  };

  useEffect(() => {
    api.get('/admin/invites').then(({ invites }) => setInvites(invites)).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLastAcceptUrl('');
    setSubmitting(true);
    try {
      const { acceptUrl, emailSent } = await api.post('/admin/invites', { email, role });
      setLastAcceptUrl(acceptUrl);
      setLastEmailSent(emailSent);
      setEmail('');
      loadInvites();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Link to="/admin" className="text-sm text-gray-500 hover:text-teal-600 flex items-center gap-1 mb-2">
        <ArrowLeft className="w-4 h-4" />
        Back to dashboard
      </Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Invite Admins</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6 mb-6 space-y-4 max-w-xl">
        <h2 className="text-lg font-semibold text-gray-900">New Invite</h2>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">{error}</div>
        )}
        {lastAcceptUrl && (
          <div className="bg-teal-50 border border-teal-200 text-teal-900 text-sm rounded-md px-4 py-3 break-all">
            {lastEmailSent ? (
              'Invite created and emailed to the invitee.'
            ) : (
              <>
                Invite created, but email sending isn't configured on the server. Share this link with them directly:
                <br />
                <span className="font-mono">{lastAcceptUrl}</span>
              </>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Admin category</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="sales_admin">Sales Admin</option>
            <option value="finance_admin">Finance Admin</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="press bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white px-6 py-2 rounded-md font-medium"
        >
          {submitting ? 'Sending…' : 'Create Invite'}
        </button>
      </form>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[560px]">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Expires</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-500">Loading…</td></tr>
            )}
            {!loading && invites.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-500">No invites yet.</td></tr>
            )}
            {invites.map((invite) => (
              <tr key={invite.id}>
                <td className="px-4 py-3 text-gray-900">{invite.email}</td>
                <td className="px-4 py-3 text-gray-600 capitalize">{invite.role.replace('_', ' ')}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                      invite.status === 'accepted'
                        ? 'bg-teal-100 text-teal-700'
                        : invite.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {invite.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{new Date(invite.expires_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
