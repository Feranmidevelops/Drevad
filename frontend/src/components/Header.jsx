import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, User, Heart, ShoppingCart, LogOut, Package, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Header({ bordered = true }) {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { itemCount: wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      setMobileOpen(false);
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <header className={`bg-white ${bordered ? 'border-b border-gray-200' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link
            to="/"
            className="press w-10 h-10 bg-teal-600 rounded flex items-center justify-center text-white font-bold text-xl flex-shrink-0"
          >
            R
          </Link>

          <form onSubmit={handleSearch} className="hidden md:block flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search here"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
          </form>

          <div className="flex items-center space-x-4 md:space-x-6 ml-auto">
            <div className="hidden md:flex items-center space-x-6">
              {user ? (
                <>
                  <Link to="/account" className="press flex flex-col items-center text-gray-700 hover:text-teal-600">
                    <User className="w-5 h-5" />
                    <span className="text-xs mt-1">Account</span>
                  </Link>
                  <Link to="/orders" className="press flex flex-col items-center text-gray-700 hover:text-teal-600">
                    <Package className="w-5 h-5" />
                    <span className="text-xs mt-1">Orders</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="press flex flex-col items-center text-gray-700 hover:text-teal-600"
                    title={`Log out (${user.name})`}
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="text-xs mt-1">Logout</span>
                  </button>
                </>
              ) : (
                <Link to="/login" className="press flex flex-col items-center text-gray-700 hover:text-teal-600">
                  <User className="w-5 h-5" />
                  <span className="text-xs mt-1">Login</span>
                </Link>
              )}
            </div>

            <Link to="/wishlist" className="press flex flex-col items-center text-gray-700 hover:text-teal-600 relative">
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-teal-600 text-white text-[10px] font-semibold rounded-full w-4 h-4 flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
              <span className="hidden md:inline text-xs mt-1">Wishlist</span>
            </Link>
            <Link to="/cart" className="press flex flex-col items-center text-gray-700 hover:text-teal-600 relative">
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-teal-600 text-white text-[10px] font-semibold rounded-full w-4 h-4 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
              <span className="hidden md:inline text-xs mt-1">Cart</span>
            </Link>

            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="press md:hidden text-gray-700 p-1"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearch}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search here"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </form>

          <div className="flex flex-col space-y-1">
            {user ? (
              <>
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="press flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-gray-50 text-gray-700"
                >
                  <User className="w-5 h-5" />
                  <span>Account</span>
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="press flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-gray-50 text-gray-700"
                >
                  <Package className="w-5 h-5" />
                  <span>Orders</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="press flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-gray-50 text-gray-700 text-left"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="press flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-gray-50 text-gray-700"
              >
                <User className="w-5 h-5" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
