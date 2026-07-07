import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, Star, ShoppingBag, Trash2, Heart } from 'lucide-react';
import Header from '../components/Header';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const ADMIN_ROLES = ['super_admin', 'sales_admin', 'finance_admin'];

// Keyed by :id in the route below so navigating between products remounts
// this component - quantity/product state resets for free instead of
// needing a manual reset inside an effect.
export default function ProductDetailPage() {
  const { id } = useParams();
  return <ProductDetailView key={id} id={id} />;
}

function ProductDetailView({ id }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, addToWishlist, removeFromWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('white');
  const [activeTab, setActiveTab] = useState('description');
  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const loadProduct = () => api.get(`/products/${id}`).then(({ product }) => setProduct(product));
  const loadReviews = () => api.get(`/products/${id}/reviews`).then(({ reviews }) => setReviews(reviews));

  // loadProduct/loadReviews close over `id`, which is already the only
  // dependency that should re-trigger this fetch (the component remounts
  // on id change anyway via the key= in ProductDetailPage above).
  useEffect(() => {
    loadProduct().catch(() => setProduct(null));
    loadReviews().catch(() => setReviews([]));
    api
      .get('/products')
      .then(({ products }) => setRelatedProducts(products.filter((p) => p.id !== id).slice(0, 4)))
      .catch(() => setRelatedProducts([]));
  }, [id]); /* eslint-disable-line react-hooks/exhaustive-deps */

  const myReview = reviews.find((r) => r.user_id === user?.id);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (myRating === 0) {
      setReviewError('Please select a star rating.');
      return;
    }
    setReviewError('');
    setSubmittingReview(true);
    try {
      await api.post(`/products/${id}/reviews`, { rating: myRating, comment: myComment });
      setMyRating(0);
      setMyComment('');
      await Promise.all([loadReviews(), loadProduct()]);
    } catch (err) {
      setReviewError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!confirm('Delete this review?')) return;
    await api.delete(`/reviews/${reviewId}`);
    await Promise.all([loadReviews(), loadProduct()]);
  };

  const colors = [
    { name: 'white', value: '#FFFFFF', border: true },
    { name: 'pink', value: '#E91E63' },
    { name: 'blue', value: '#1E40AF' },
    { name: 'yellow', value: '#FDE047' },
    { name: 'beige', value: '#F5DEB3' }
  ];

  const handleAddToCart = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    addToCart(id, quantity).catch((err) => alert(err.message));
  };

  const handleBuyNow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(id, quantity);
      navigate('/cart');
    } catch (err) {
      alert(err.message);
    }
  };

  const wishlisted = isWishlisted(id);
  const handleToggleWishlist = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    (wishlisted ? removeFromWishlist(id) : addToWishlist(id)).catch((err) => alert(err.message));
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-gray-600">Loading product…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center text-sm text-gray-600">
          <a 
          onClick={() => navigate('/')}
          href="#" className="text-teal-600 hover:text-teal-700">Home</a>
          <span className="mx-2">/</span>
          <a 
           onClick={() => navigate('/electronics')}
          href="#" className="text-teal-600 hover:text-teal-700">Electronics</a>
          <span className="mx-2">/</span>
          <a href="#" className="text-teal-600 hover:text-teal-700">{product.category || 'Products'}</a>
          <span className="mx-2">/</span>
          <span className="text-gray-900">{product.name}</span>
        </div>
      </div>

      {/* Product Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Product Image */}
          <div className="flex items-center justify-center rounded-2xl p-2">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full max-h-[480px] object-contain rounded-xl"
            />
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <p className="text-gray-600 mb-3">{product.description}</p>

            {/* Rating */}
            <div className="flex items-center mb-4">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="ml-2 text-sm text-gray-600">
                {Number(product.rating).toFixed(1)} ({product.reviews_count} review{product.reviews_count === 1 ? '' : 's'})
              </span>
            </div>

            {/* Price */}
            <div className="text-3xl font-bold text-gray-900 mb-6">${Number(product.price).toFixed(2)}</div>

            {/* Stock */}
            <p className={`text-sm mb-4 ${product.quantity > 0 ? 'text-gray-600' : 'text-red-600 font-medium'}`}>
              {product.quantity > 0 ? `${product.quantity} in stock` : 'Out of stock'}
            </p>

            {/* Color Selection */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Choose a Color</h3>
              <div className="flex space-x-3">
                {colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => setSelectedColor(color.name)}
                    className={`w-8 h-8 rounded-full ${
                      selectedColor === color.name
                        ? 'ring-2 ring-offset-2 ring-teal-600'
                        : ''
                    } ${color.border ? 'border-2 border-gray-300' : ''}`}
                    style={{ backgroundColor: color.value }}
                  />
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Quantity</h3>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <span className="text-lg font-medium w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                  disabled={quantity >= product.quantity}
                  className="w-10 h-10 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 mb-6">
              <button
                onClick={handleBuyNow}
                disabled={product.quantity === 0}
                className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-3 rounded-md font-medium transition-colors"
              >
                Buy Now
              </button>
              <button
                onClick={handleAddToCart}
                disabled={product.quantity === 0}
                className="flex-1 border-2 border-teal-600 text-teal-600 hover:bg-teal-50 disabled:opacity-50 py-3 rounded-md font-medium transition-colors"
              >
                Add to Cart
              </button>
              <button
                onClick={handleToggleWishlist}
                title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`w-12 h-12 flex-shrink-0 rounded-md border-2 flex items-center justify-center transition-colors ${
                  wishlisted ? 'border-red-500 text-red-500 bg-red-50' : 'border-gray-300 text-gray-500 hover:bg-gray-50'
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Delivery Info */}
            <div className="space-y-2 text-sm text-gray-600">
              <p>• Estimated delivery: 5-7 business days</p>
              <p>• Free returns within 30 days</p>
              <p>• 100% secure payment</p>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="mt-16">
          <div className="border-b border-gray-200">
            <div className="flex space-x-8">
              <button
                onClick={() => setActiveTab('description')}
                className={`pb-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'description'
                    ? 'border-teal-600 text-teal-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Description
              </button>
              <button
                onClick={() => setActiveTab('specification')}
                className={`pb-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'specification'
                    ? 'border-teal-600 text-teal-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Specification
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`pb-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'reviews'
                    ? 'border-teal-600 text-teal-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Reviews
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="py-8">
            {activeTab === 'description' && (
              <div className="prose max-w-none">
                <p className="text-gray-700 mb-6">
                  {product.description || 'No description available for this product yet.'}
                </p>
              </div>
            )}
            {activeTab === 'specification' && (
              <div>
                {product.specifications && Object.keys(product.specifications).length > 0 ? (
                  <table className="w-full max-w-2xl text-sm">
                    <tbody>
                      {Object.entries(product.specifications).map(([key, value]) => (
                        <tr key={key} className="border-b border-gray-100">
                          <td className="py-3 pr-6 font-medium text-gray-900 w-1/3">{key}</td>
                          <td className="py-3 text-gray-700">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-600">No specifications listed for this product yet.</p>
                )}
              </div>
            )}
            {activeTab === 'reviews' && (
              <div className="max-w-2xl">
                {user && !myReview && (
                  <form onSubmit={handleSubmitReview} className="mb-8 pb-8 border-b border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Write a review</h3>
                    {reviewError && (
                      <p className="text-red-600 text-sm mb-3">{reviewError}</p>
                    )}
                    <div className="flex items-center space-x-1 mb-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setMyRating(star)}
                          className="p-0.5"
                        >
                          <Star
                            className={`w-6 h-6 ${star <= myRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={myComment}
                      onChange={(e) => setMyComment(e.target.value)}
                      placeholder="Share your thoughts about this product (optional)"
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 mb-3"
                    />
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white px-6 py-2 rounded-md font-medium"
                    >
                      {submittingReview ? 'Submitting…' : 'Submit Review'}
                    </button>
                  </form>
                )}

                {!user && (
                  <p className="text-sm text-gray-600 mb-8">
                    <button onClick={() => navigate('/login')} className="text-teal-600 hover:text-teal-700 font-medium">
                      Log in
                    </button>{' '}
                    to write a review.
                  </p>
                )}

                {reviews.length === 0 && (
                  <p className="text-gray-600">No reviews yet. Be the first to review this product.</p>
                )}

                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review.id} className="pb-6 border-b border-gray-100 last:border-0">
                      <div className="flex items-center justify-between mb-1">
                        <div>
                          <span className="font-semibold text-gray-900 mr-2">{review.reviewer_name}</span>
                          <div className="inline-flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                        </div>
                        {(review.user_id === user?.id || ADMIN_ROLES.includes(user?.role)) && (
                          <button
                            onClick={() => handleDeleteReview(review.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-2">
                        {new Date(review.created_at).toLocaleDateString()}
                      </p>
                      {review.comment && <p className="text-gray-700 text-sm">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Items */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Related Items</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(`/product/${item.id}`)}
                className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className="aspect-square bg-gray-100 relative">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-gray-900 font-medium mb-1">{item.name}</h3>
                  <p className="text-lg font-bold text-gray-900 mb-2">${Number(item.price).toFixed(2)}</p>
                  <div className="flex items-center mb-3">
                    <div className="flex items-center text-yellow-400 mr-2">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm text-gray-700 ml-1">{item.rating}</span>
                    </div>
                    <span className="text-sm text-gray-500">({item.reviews_count})</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!user) return navigate('/login');
                      addToCart(item.id, 1).catch((err) => alert(err.message));
                    }}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-md flex items-center justify-center space-x-2 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span className="text-sm font-medium">Add to Cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-12">
            <div className="w-10 h-10 bg-teal-600 rounded flex items-center justify-center text-white font-bold text-xl mb-6">
              R
            </div>
            <p className="text-gray-400 mb-4 max-w-md">
              Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
            </p>
            <div className="flex max-w-md">
              <input
                type="email"
                placeholder="Email address"
                className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-l-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-white"
              />
              <button className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-r-md font-medium transition-colors">
                Subscribe
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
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

          <div className="border-t border-gray-800 pt-8">
            <p className="text-center text-gray-500 text-sm">
              © 2023 Rishimck. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}