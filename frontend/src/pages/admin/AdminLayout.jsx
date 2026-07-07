import { NavLink, Outlet, Link } from 'react-router-dom';
import { Package, ClipboardList, UserPlus, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItemClass = ({ isActive }) =>
  `flex items-center space-x-3 px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
    isActive ? 'bg-teal-600 text-white' : 'text-gray-700 hover:bg-gray-100'
  }`;

export default function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-9 h-9 bg-teal-600 rounded flex items-center justify-center text-white font-bold">R</div>
            <span className="font-semibold text-gray-900">Admin</span>
          </Link>
          <p className="text-xs text-gray-500 mt-2 capitalize">{user?.role?.replace('_', ' ')}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavLink to="/admin/products" className={navItemClass}>
            <Package className="w-4 h-4" />
            <span>Products</span>
          </NavLink>
          <NavLink to="/admin/orders" className={navItemClass}>
            <ClipboardList className="w-4 h-4" />
            <span>Orders</span>
          </NavLink>
          {user?.role === 'super_admin' && (
            <NavLink to="/admin/invites" className={navItemClass}>
              <UserPlus className="w-4 h-4" />
              <span>Invite Admins</span>
            </NavLink>
          )}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <LogOut className="w-4 h-4" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
