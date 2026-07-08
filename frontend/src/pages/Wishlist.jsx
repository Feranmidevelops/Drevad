import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, Star } from 'lucide-react';
import Header from '../components/Header';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const toast = useToast();
  const [busyIds, setBusyIds] = useState(new Set());
  const [removingIds, setRemovingIds] = useState(new Set());

  const handleAddToCart = (productId) => {
    if (busyIds.has(productId)) return;
    setBusyIds((prev) => new Set(prev).add(productId));
    addToCart(productId, 1)
      .then(() => toast.success('Added to cart'))
      .catch((err) => toast.error(err.message))
      .finally(() =>
        setBusyIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        })
      );
  };

  const handleRemove = (productId) => {
    if (removingIds.has(productId)) return;
    setRemovingIds((prev) => new Set(prev).add(productId));
    removeFromWishlist(productId)
      .catch((err) => toast.error(err.message))
      .finally(() =>
        setRemovingIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        })
      );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center text-sm text-gray-600">
            <Link to="/" className="text-teal-600 hover:text-teal-700">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Wishlist</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Wishlist</h1>

        {loading && <p className="text-gray-500">Loading wishlist…</p>}

        {!loading && items.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Heart className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 mb-4">Your wishlist is empty.</p>
            <Link to="/" className="text-teal-600 hover:text-teal-700 font-medium">
              Start browsing
            </Link>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {items.map(({ id, product }) => (
            <div
              key={id}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow relative group"
            >
              <button
                onClick={() => handleRemove(product.id)}
                disabled={removingIds.has(product.id)}
                className="press absolute top-2 right-2 sm:top-3 sm:right-3 z-10 w-7 h-7 sm:w-8 sm:h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-red-50 text-gray-500 hover:text-red-600 disabled:opacity-50"
                title="Remove from wishlist"
              >
                <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>

              <div
                onClick={() => navigate(`/product/${product.id}`)}
                className="aspect-square bg-gray-100 relative cursor-pointer"
              >
                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
              </div>

              <div className="p-2 sm:p-4">
                <h3
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="text-gray-900 font-medium mb-1 cursor-pointer hover:text-teal-600 text-sm sm:text-base truncate"
                >
                  {product.name}
                </h3>
                <div className="flex items-center mb-2">
                  <div className="flex items-center text-yellow-400 mr-2">
                    <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                    <span className="text-xs sm:text-sm text-gray-700 ml-1">{product.rating}</span>
                  </div>
                  <span className="text-xs sm:text-sm text-gray-500">({product.reviews_count})</span>
                </div>
                <p className="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3">₦{Number(product.price).toFixed(2)}</p>
                <button
                  onClick={() => handleAddToCart(product.id)}
                  disabled={product.quantity === 0 || busyIds.has(product.id)}
                  className="press w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-1.5 sm:py-2 rounded-md flex items-center justify-center space-x-1.5 sm:space-x-2 transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="text-xs sm:text-sm font-medium">{product.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
