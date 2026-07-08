import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Minus, Plus, Star, ShoppingBag, Trash2, Heart } from 'lucide-react';
import Header from '../components/Header';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';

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
  const toast = useToast();
  const confirm = useConfirm();

  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState('loading');
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [submittingCart, setSubmittingCart] = useState(false);
  const [submittingWishlist, setSubmittingWishlist] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState(null);
  const [relatedBusyIds, setRelatedBusyIds] = useState(new Set());

  const loadProduct = () => api.get(`/products/${id}`).then(({ product }) => setProduct(product));
  const loadReviews = () => api.get(`/products/${id}/reviews`).then(({ reviews }) => setReviews(reviews));

  const loadAll = () => {
    loadProduct()
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
    loadReviews().catch(() => setReviews([]));
    api
      .get('/products')
      .then(({ products }) => setRelatedProducts(products.filter((p) => p.id !== id).slice(0, 4)))
      .catch(() => setRelatedProducts([]));
  };

  // loadAll closes over `id`, which is already the only dependency that
  // should re-trigger this fetch (the component remounts on id change
  // anyway via the key= in ProductDetailPage above).
  useEffect(() => {
    loadAll();
  }, [id]); /* eslint-disable-line react-hooks/exhaustive-deps */

  const retryLoad = () => {
    setStatus('loading');
    loadAll();
  };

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
      toast.success('Review submitted');
    } catch (err) {
      setReviewError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (deletingReviewId) return;
    if (!(await confirm({ message: 'Delete this review?', confirmLabel: 'Delete', danger: true }))) return;
    setDeletingReviewId(reviewId);
    try {
      await api.delete(`/reviews/${reviewId}`);
      await Promise.all([loadReviews(), loadProduct()]);
      toast.success('Review deleted');
    } catch (err) {
      toast.error(err.message || 'Could not delete review. Please try again.');
    } finally {
      setDeletingReviewId(null);
    }
  };

  const handleAddToCart = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (submittingCart) return;
    setSubmittingCart(true);
    addToCart(id, quantity)
      .then(() => toast.success('Added to cart'))
      .catch((err) => toast.error(err.message))
      .finally(() => setSubmittingCart(false));
  };

  const handleBuyNow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (submittingCart) return;
    setSubmittingCart(true);
    try {
      await addToCart(id, quantity);
      navigate('/cart');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingCart(false);
    }
  };

  const wishlisted = isWishlisted(id);
  const handleToggleWishlist = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (submittingWishlist) return;
    setSubmittingWishlist(true);
    (wishlisted ? removeFromWishlist(id) : addToWishlist(id))
      .then(() => toast.success(wishlisted ? 'Removed from wishlist' : 'Added to wishlist'))
      .catch((err) => toast.error(err.message))
      .finally(() => setSubmittingWishlist(false));
  };

  const handleRelatedAddToCart = (e, productId) => {
    e.stopPropagation();
    if (!user) return navigate('/login');
    if (relatedBusyIds.has(productId)) return;
    setRelatedBusyIds((prev) => new Set(prev).add(productId));
    addToCart(productId, 1)
      .then(() => toast.success('Added to cart'))
      .catch((err) => toast.error(err.message))
      .finally(() =>
        setRelatedBusyIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        })
      );
  };

  if (status !== 'success') {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {status === 'error' ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center max-w-md mx-auto">
              <p className="text-red-700 mb-3">Couldn't load this product. Please check your connection.</p>
              <button
                onClick={retryLoad}
                className="press bg-white border border-red-300 text-red-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-red-50"
              >
                Try again
              </button>
            </div>
          ) : (
            <p className="text-gray-600">Loading product…</p>
          )}
        </div>
      </div>
    );
  }

  const categoryPath = product.category ? `/${product.category.toLowerCase()}` : '/';

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center text-sm text-gray-600">
          <Link to="/" className="text-teal-600 hover:text-teal-700">Home</Link>
          <span className="mx-2">/</span>
          <Link to={categoryPath} className="text-teal-600 hover:text-teal-700">{product.category || 'Products'}</Link>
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
            <div className="text-3xl font-bold text-gray-900 mb-6">₦{Number(product.price).toFixed(2)}</div>

            {/* Stock */}
            <p className={`text-sm mb-4 ${product.quantity > 0 ? 'text-gray-600' : 'text-red-600 font-medium'}`}>
              {product.quantity > 0 ? `${product.quantity} in stock` : 'Out of stock'}
            </p>

            {/* Quantity */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Quantity</h3>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="press w-10 h-10 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <span className="text-lg font-medium w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                  disabled={quantity >= product.quantity}
                  className="press w-10 h-10 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 mb-6">
              <button
                onClick={handleBuyNow}
                disabled={product.quantity === 0 || submittingCart}
                className="press flex-1 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-3 rounded-md font-medium transition-colors"
              >
                Buy Now
              </button>
              <button
                onClick={handleAddToCart}
                disabled={product.quantity === 0 || submittingCart}
                className="press flex-1 border-2 border-teal-600 text-teal-600 hover:bg-teal-50 disabled:opacity-50 py-3 rounded-md font-medium transition-colors"
              >
                Add to Cart
              </button>
              <button
                onClick={handleToggleWishlist}
                disabled={submittingWishlist}
                title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`press w-12 h-12 flex-shrink-0 rounded-md border-2 flex items-center justify-center transition-colors disabled:opacity-50 ${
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
                      className="press bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white px-6 py-2 rounded-md font-medium"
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
                            disabled={deletingReviewId === review.id}
                            className="press text-gray-400 hover:text-red-600 disabled:opacity-50"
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
                  <p className="text-lg font-bold text-gray-900 mb-2">₦{Number(item.price).toFixed(2)}</p>
                  <div className="flex items-center mb-3">
                    <div className="flex items-center text-yellow-400 mr-2">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm text-gray-700 ml-1">{item.rating}</span>
                    </div>
                    <span className="text-sm text-gray-500">({item.reviews_count})</span>
                  </div>
                  <button
                    onClick={(e) => handleRelatedAddToCart(e, item.id)}
                    disabled={relatedBusyIds.has(item.id)}
                    className="press w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-2 rounded-md flex items-center justify-center space-x-2 transition-colors"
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