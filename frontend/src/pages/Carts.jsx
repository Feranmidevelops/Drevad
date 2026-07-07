
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Minus, Plus, Trash2, Tag, X } from 'lucide-react';
import Header from '../components/Header';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { ApiError } from '../lib/api';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, loading, updateQuantity, removeItem, coupon, discount, discountedTax, discountedTotal, applyCoupon, clearCoupon } =
    useCart();
  const toast = useToast();
  const confirm = useConfirm();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [busyItemId, setBusyItemId] = useState(null);

  const { items, subtotal, shipping } = cart;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponError('');
    setApplyingCoupon(true);
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      setCouponError(err instanceof ApiError ? err.message : 'Could not apply coupon. Please try again.');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleDecrement = async (item) => {
    if (busyItemId) return;
    if (item.quantity === 1) {
      if (!(await confirm({ message: `Remove ${item.name} from your cart?`, confirmLabel: 'Remove', danger: true }))) return;
    }
    setBusyItemId(item.id);
    try {
      if (item.quantity > 1) await updateQuantity(item.id, item.quantity - 1);
      else await removeItem(item.id);
    } catch (err) {
      toast.error(err.message || 'Could not update cart. Please try again.');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleIncrement = async (item) => {
    if (busyItemId) return;
    setBusyItemId(item.id);
    try {
      await updateQuantity(item.id, item.quantity + 1);
    } catch (err) {
      toast.error(err.message || 'Could not update cart. Please try again.');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleRemove = async (item) => {
    if (busyItemId) return;
    setBusyItemId(item.id);
    try {
      await removeItem(item.id);
    } catch (err) {
      toast.error(err.message || 'Could not remove item. Please try again.');
    } finally {
      setBusyItemId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center text-sm text-gray-600">
            <Link to="/" className="text-teal-600 hover:text-teal-700">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Cart</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">My Cart</h2>
                <div className="ml-3 w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {items.length}
                </div>
              </div>

              {loading && <p className="text-gray-500 text-sm">Loading cart…</p>}

              {!loading && items.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-600 mb-4">Your cart is empty.</p>
                  <button
                    onClick={() => navigate('/')}
                    className="press bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              )}

              <div className="space-y-6">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 pb-6 border-b border-gray-200 last:border-0">
                    <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-gray-900 mb-1">{item.name}</h3>
                      <p className="text-sm text-gray-600">${item.price.toFixed(2)} each</p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleDecrement(item)}
                        disabled={busyItemId === item.id}
                        className="press w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                        title={item.quantity === 1 ? 'Remove item' : 'Decrease quantity'}
                      >
                        {item.quantity === 1 ? (
                          <Trash2 className="w-4 h-4 text-gray-600" />
                        ) : (
                          <Minus className="w-4 h-4 text-gray-600" />
                        )}
                      </button>
                      <span className="text-base font-medium w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleIncrement(item)}
                        disabled={item.quantity >= item.stock || busyItemId === item.id}
                        className="press w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                      >
                        <Plus className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleRemove(item)}
                        disabled={busyItemId === item.id}
                        className="press w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 text-gray-600 disabled:opacity-40"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-lg font-bold text-gray-900 min-w-[80px] text-right">
                      ${item.lineTotal.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Summary</h3>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-3">Apply Discount</label>
                {coupon ? (
                  <div className="flex items-center justify-between bg-teal-50 border border-teal-200 rounded-md px-4 py-2">
                    <div className="flex items-center space-x-2 text-teal-800 text-sm font-medium">
                      <Tag className="w-4 h-4" />
                      <span>{coupon.code} applied</span>
                    </div>
                    <button onClick={clearCoupon} className="press text-teal-700 hover:text-teal-900">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Enter Coupon Code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={applyingCoupon}
                      className="press bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white px-6 py-2 rounded-md font-medium transition-colors"
                    >
                      {applyingCoupon ? 'Applying…' : 'Apply'}
                    </button>
                  </div>
                )}
                {couponError && <p className="text-red-600 text-sm mt-2">{couponError}</p>}
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Sub Total</span>
                  <span className="font-medium text-gray-900">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-teal-700">
                    <span>Discount</span>
                    <span className="font-medium">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax (10%)</span>
                  <span className="font-medium text-gray-900">${discountedTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className="font-medium text-gray-900">${shipping.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between text-base font-bold text-gray-900 pt-4 border-t border-gray-200 mb-6">
                <span>Total</span>
                <span>${discountedTotal.toFixed(2)}</span>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => navigate('/checkout')}
                  disabled={items.length === 0}
                  className="press w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-3 rounded-md font-medium transition-colors"
                >
                  Proceed to Check out
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="press w-full border-2 border-gray-300 text-gray-700 hover:bg-gray-50 py-3 rounded-md font-medium transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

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
