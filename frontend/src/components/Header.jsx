import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, User, Heart, ShoppingCart, LogOut, Package } from 'lucide-react';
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

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className={`bg-white ${bordered ? 'border-b border-gray-200' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="w-10 h-10 bg-teal-600 rounded flex items-center justify-center text-white font-bold text-xl">
            R
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-8">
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

          <div className="flex items-center space-x-6">
            {user ? (
              <>
                <Link to="/account" className="flex flex-col items-center text-gray-700 hover:text-teal-600">
                  <User className="w-5 h-5" />
                  <span className="text-xs mt-1">Account</span>
                </Link>
                <Link to="/orders" className="flex flex-col items-center text-gray-700 hover:text-teal-600">
                  <Package className="w-5 h-5" />
                  <span className="text-xs mt-1">Orders</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex flex-col items-center text-gray-700 hover:text-teal-600"
                  title={`Log out (${user.name})`}
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-xs mt-1">Logout</span>
                </button>
              </>
            ) : (
              <Link to="/login" className="flex flex-col items-center text-gray-700 hover:text-teal-600">
                <User className="w-5 h-5" />
                <span className="text-xs mt-1">Login</span>
              </Link>
            )}
            <Link to="/wishlist" className="flex flex-col items-center text-gray-700 hover:text-teal-600 relative">
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-teal-600 text-white text-[10px] font-semibold rounded-full w-4 h-4 flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
              <span className="text-xs mt-1">Wishlist</span>
            </Link>
            <Link to="/cart" className="flex flex-col items-center text-gray-700 hover:text-teal-600 relative">
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-teal-600 text-white text-[10px] font-semibold rounded-full w-4 h-4 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
              <span className="text-xs mt-1">Cart</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
