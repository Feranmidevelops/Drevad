import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { Package, ClipboardList, UserPlus, LogOut, Tag, BarChart3, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItemClass = ({ isActive }) =>
  `flex items-center space-x-3 px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
    isActive ? 'bg-teal-600 text-white' : 'text-gray-700 hover:bg-gray-100'
  }`;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      {/* Mobile top bar - hamburger sits on the left, matching the side the drawer slides in from */}
      <div className="lg:hidden flex items-center space-x-3 p-4 bg-white border-b border-gray-200">
        <button onClick={() => setSidebarOpen(true)} className="press text-gray-700 p-1" aria-label="Open menu">
          <Menu className="w-6 h-6" />
        </button>
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-9 h-9 bg-teal-600 rounded flex items-center justify-center text-white font-bold">R</div>
          <span className="font-semibold text-gray-900">Admin</span>
        </Link>
      </div>

      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/30 z-30" onClick={closeSidebar} />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-9 h-9 bg-teal-600 rounded flex items-center justify-center text-white font-bold">R</div>
            <span className="font-semibold text-gray-900">Admin</span>
          </Link>
          <button onClick={closeSidebar} className="press lg:hidden text-gray-500 p-1" aria-label="Close menu">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2 px-6 capitalize">{user?.role?.replace('_', ' ')}</p>

        <nav className="flex-1 p-4 space-y-1">
          {['super_admin', 'sales_admin'].includes(user?.role) && (
            <NavLink to="/admin/products" className={navItemClass} onClick={closeSidebar}>
              <Package className="w-4 h-4" />
              <span>Products</span>
            </NavLink>
          )}
          <NavLink to="/admin/orders" className={navItemClass} onClick={closeSidebar}>
            <ClipboardList className="w-4 h-4" />
            <span>Orders</span>
          </NavLink>
          <NavLink to="/admin/coupons" className={navItemClass} onClick={closeSidebar}>
            <Tag className="w-4 h-4" />
            <span>Coupons</span>
          </NavLink>
          {['super_admin', 'finance_admin'].includes(user?.role) && (
            <NavLink to="/admin/analytics" className={navItemClass} onClick={closeSidebar}>
              <BarChart3 className="w-4 h-4" />
              <span>Analytics</span>
            </NavLink>
          )}
          {user?.role === 'super_admin' && (
            <NavLink to="/admin/invites" className={navItemClass} onClick={closeSidebar}>
              <UserPlus className="w-4 h-4" />
              <span>Invite Admins</span>
            </NavLink>
          )}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="press w-full flex items-center space-x-3 px-4 py-2.5 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <LogOut className="w-4 h-4" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
