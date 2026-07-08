import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Star, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import Header from './Header';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

const CATEGORY_LINKS = [
  { name: 'Electronics', path: '/electronics' },
  { name: 'Fashion', path: '/fashion' },
  { name: 'Groceries', path: '/groceries' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

const PAGE_SIZE = 24;

// Powers both category browse pages (category="Electronics") and the
// search results page (searchQuery="watch") - same grid/filters either way.
export default function CategoryPage({ category, searchQuery }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, addToWishlist, removeFromWishlist } = useWishlist();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('newest');
  const [status, setStatus] = useState('loading');

  const [priceMinInput, setPriceMinInput] = useState('');
  const [priceMaxInput, setPriceMaxInput] = useState('');
  const [appliedMinPrice, setAppliedMinPrice] = useState('');
  const [appliedMaxPrice, setAppliedMaxPrice] = useState('');

  const [busyIds, setBusyIds] = useState(new Set());
  const [wishlistBusyIds, setWishlistBusyIds] = useState(new Set());

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (searchQuery) params.set('search', searchQuery);
    params.set('sort', sort);
    params.set('page', page);
    params.set('limit', PAGE_SIZE);
    if (appliedMinPrice !== '') params.set('minPrice', appliedMinPrice);
    if (appliedMaxPrice !== '') params.set('maxPrice', appliedMaxPrice);

    api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        setProducts(res.products);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setStatus('success');
      })
      .catch(() => {
        setProducts([]);
        setTotal(0);
        setTotalPages(1);
        setStatus('error');
      });
  }, [category, searchQuery, sort, page, appliedMinPrice, appliedMaxPrice]);

  const hasPriceFilter = appliedMinPrice !== '' || appliedMaxPrice !== '';

  const clearFilters = () => {
    setStatus('loading');
    setPage(1);
    setPriceMinInput('');
    setPriceMaxInput('');
    setAppliedMinPrice('');
    setAppliedMaxPrice('');
  };

  const applyPriceFilter = (e) => {
    e.preventDefault();
    setStatus('loading');
    setPage(1);
    setAppliedMinPrice(priceMinInput);
    setAppliedMaxPrice(priceMaxInput);
  };

  const handleSortChange = (e) => {
    setStatus('loading');
    setPage(1);
    setSort(e.target.value);
  };

  const goToPage = (nextPage) => {
    setStatus('loading');
    setPage(nextPage);
  };

  const handleAddToCart = (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }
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

  const handleToggleWishlist = (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (wishlistBusyIds.has(productId)) return;
    setWishlistBusyIds((prev) => new Set(prev).add(productId));
    const wasWishlisted = isWishlisted(productId);
    (wasWishlisted ? removeFromWishlist(productId) : addToWishlist(productId))
      .then(() => toast.success(wasWishlisted ? 'Removed from wishlist' : 'Added to wishlist'))
      .catch((err) => toast.error(err.message))
      .finally(() =>
        setWishlistBusyIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        })
      );
  };

  const heading = searchQuery ? `Search results for "${searchQuery}"` : category;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center text-sm text-gray-600">
            <Link to="/" className="text-teal-600 hover:text-teal-700">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">{heading}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            {/* Categories */}
            <div className="bg-white rounded-lg p-6 mb-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Categories</h2>
              <ul className="space-y-3">
                {CATEGORY_LINKS.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className={`text-sm ${
                        link.name === category ? 'text-teal-600 font-semibold' : 'text-gray-700 hover:text-teal-600'
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Range */}
            <form onSubmit={applyPriceFilter} className="bg-white rounded-lg p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Price range</h3>
              <div className="flex items-center space-x-2 mb-3">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={priceMinInput}
                  onChange={(e) => setPriceMinInput(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={priceMaxInput}
                  onChange={(e) => setPriceMaxInput(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <button
                type="submit"
                className="press w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-md text-sm font-medium transition-colors"
              >
                Apply
              </button>
            </form>
          </aside>

          {/* Products Grid */}
          <main className="lg:col-span-9">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-600">
                {status === 'loading' ? 'Loading…' : `${total} product${total === 1 ? '' : 's'} found`}
              </p>
              <select
                value={sort}
                onChange={handleSortChange}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {status === 'error' && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center mb-6">
                <p className="text-red-700 mb-3">Couldn't load products. Please check your connection.</p>
                <button
                  onClick={() => setStatus('loading')}
                  className="press bg-white border border-red-300 text-red-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-red-50"
                >
                  Try again
                </button>
              </div>
            )}

            {status === 'success' && products.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-3">No products match your filters.</p>
                {hasPriceFilter && (
                  <button
                    onClick={clearFilters}
                    className="press text-teal-600 hover:text-teal-700 font-medium text-sm"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="bg-white rounded-lg overflow-hidden hover:shadow-lg transition-shadow relative group cursor-pointer"
                >
                  {/* Wishlist Icon */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleToggleWishlist(product.id); }}
                    disabled={wishlistBusyIds.has(product.id)}
                    className="press absolute top-2 right-2 sm:top-3 sm:right-3 z-10 w-7 h-7 sm:w-8 sm:h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-100 disabled:opacity-50"
                  >
                    <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted(product.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
                  </button>

                  {/* Product Image */}
                  <div className="aspect-square bg-gray-100 relative overflow-hidden">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="p-2 sm:p-4">
                    <h3 className="text-gray-900 font-medium mb-1 sm:mb-2 text-sm truncate">
                      {product.name}
                    </h3>
                    <p className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">₦{Number(product.price).toFixed(2)}</p>
                    <div className="flex items-center mb-2 sm:mb-3">
                      <div className="flex items-center text-yellow-400 mr-2">
                        <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                        <span className="text-xs sm:text-sm text-gray-700 ml-1">{product.rating}</span>
                      </div>
                      <span className="text-xs sm:text-sm text-gray-500">({product.reviews_count})</span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAddToCart(product.id); }}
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-4 mt-8">
                <button
                  onClick={() => goToPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="press px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 flex items-center space-x-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
                <button
                  onClick={() => goToPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="press px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 flex items-center space-x-1"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="w-10 h-10 bg-teal-600 rounded flex items-center justify-center text-white font-bold text-xl mb-6">
            R
          </div>
          <p className="text-center text-gray-500 text-sm">© 2023 Rayna. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
