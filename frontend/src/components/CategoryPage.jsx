import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import Header from './Header';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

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

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);

  const [priceMinInput, setPriceMinInput] = useState('');
  const [priceMaxInput, setPriceMaxInput] = useState('');
  const [appliedMinPrice, setAppliedMinPrice] = useState('');
  const [appliedMaxPrice, setAppliedMaxPrice] = useState('');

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
      })
      .catch(() => {
        setProducts([]);
        setTotal(0);
        setTotalPages(1);
      })
      .finally(() => setLoading(false));
  }, [category, searchQuery, sort, page, appliedMinPrice, appliedMaxPrice]);

  const applyPriceFilter = (e) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setAppliedMinPrice(priceMinInput);
    setAppliedMaxPrice(priceMaxInput);
  };

  const handleSortChange = (e) => {
    setLoading(true);
    setPage(1);
    setSort(e.target.value);
  };

  const goToPage = (nextPage) => {
    setLoading(true);
    setPage(nextPage);
  };

  const handleAddToCart = (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    addToCart(productId, 1).catch((err) => alert(err.message));
  };

  const heading = searchQuery ? `Search results for "${searchQuery}"` : category;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center text-sm text-gray-600">
            <a onClick={() => navigate('/')} href="#" className="text-teal-600 hover:text-teal-700">Home</a>
            <span className="mx-2">/</span>
            <span className="text-gray-900">{heading}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="col-span-3">
            {/* Categories */}
            <div className="bg-white rounded-lg p-6 mb-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Categories</h2>
              <ul className="space-y-3">
                {CATEGORY_LINKS.map((link) => (
                  <li key={link.name}>
                    <a
                      onClick={() => navigate(link.path)}
                      href="#"
                      className={`text-sm ${
                        link.name === category ? 'text-teal-600 font-semibold' : 'text-gray-700 hover:text-teal-600'
                      }`}
                    >
                      {link.name}
                    </a>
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
                className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-md text-sm font-medium transition-colors"
              >
                Apply
              </button>
            </form>
          </aside>

          {/* Products Grid */}
          <main className="col-span-9">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-600">
                {loading ? 'Loading…' : `${total} product${total === 1 ? '' : 's'} found`}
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

            {!loading && products.length === 0 && (
              <p className="text-gray-500">No products match your filters.</p>
            )}

            <div className="grid grid-cols-3 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="bg-white rounded-lg overflow-hidden hover:shadow-lg transition-shadow relative group cursor-pointer"
                >
                  {/* Wishlist Icon */}
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-3 right-3 z-10 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-100"
                  >
                    <Heart className="w-4 h-4 text-gray-600" />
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
                  <div className="p-4">
                    <h3 className="text-gray-900 font-medium mb-2 text-sm">
                      {product.name}
                    </h3>
                    <p className="text-lg font-bold text-gray-900 mb-2">${Number(product.price).toFixed(2)}</p>
                    <div className="flex items-center mb-3">
                      <div className="flex items-center text-yellow-400 mr-2">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-sm text-gray-700 ml-1">{product.rating}</span>
                      </div>
                      <span className="text-sm text-gray-500">({product.reviews_count})</span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAddToCart(product.id); }}
                      disabled={product.quantity === 0}
                      className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-2 rounded-md flex items-center justify-center space-x-2 transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span className="text-sm font-medium">{product.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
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
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 flex items-center space-x-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
                <button
                  onClick={() => goToPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 flex items-center space-x-1"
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
            <div>
              <div className="w-10 h-10 bg-teal-600 rounded flex items-center justify-center text-white font-bold text-xl mb-6">
                R
              </div>
              <p className="text-gray-400 mb-4">
                Be the first to receive all the recent updates, articles and valuable materials.
              </p>
              <div className="flex max-w-md">
                <input
                  type="email"
                  placeholder="Email address"
                  className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-l-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-white"
                />
                <button className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-r-md font-medium transition-colors">
                  Subscribe
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-8">
              <div>
                <h4 className="text-white font-semibold mb-4">Company</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="hover:text-teal-400">About</a></li>
                  <li><a href="#" className="hover:text-teal-400">Security</a></li>
                  <li><a href="#" className="hover:text-teal-400">Blog</a></li>
                  <li><a href="#" className="hover:text-teal-400">Careers</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Help</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="hover:text-teal-400">Support</a></li>
                  <li><a href="#" className="hover:text-teal-400">Shipping</a></li>
                  <li><a href="#" className="hover:text-teal-400">Returns</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Legal</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="hover:text-teal-400">Terms</a></li>
                  <li><a href="#" className="hover:text-teal-400">Privacy</a></li>
                  <li><a href="#" className="hover:text-teal-400">Cookies</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <p className="text-center text-gray-500 text-sm">
              © 2023 Rayna. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
