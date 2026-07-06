import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingCart, X, Check, Package, Truck, CheckCircle2, Mail } from 'lucide-react';

export default function OrderConfirmationPage() {
    const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [showOrderConfirmedModal, setShowOrderConfirmedModal] = useState(false);

  const orderItems = [
    {
      id: 1,
      name: 'Apple iphone 13',
      color: 'Pink',
      price: 150.32,
      image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=200&h=200&fit=crop'
    },
    {
      id: 2,
      name: 'Smart watch',
      color: 'Black',
      price: 150.32,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop'
    }
  ];

  const deliveryInfo = {
    name: 'Oluwaseun Adeyemi',
    phone: '+234 801 234 5678',
    address: '16 Admiralty way, Lekki Phase 1, Lagos, Lagos state',
    email: 'Oluwaseun@gmail.com'
  };

  const subtotal = 549.00;
  const tax = 54.00;
  const shipping = 0.00;
  const total = 250.32;

  const handleApplyCoupon = () => {
    console.log('Applying coupon:', couponCode);
  };

  const handleConfirmOrder = () => {
    setShowOrderConfirmedModal(true);
  };

  const handleTrackOrder = () => {
    console.log('Tracking order...');
    setShowOrderConfirmedModal(false);
  };

  const handleContinueShopping = () => {
    setShowOrderConfirmedModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-teal-600 rounded flex items-center justify-center text-white font-bold text-xl">
                R
              </div>
            </div>

            <div className="flex-1 max-w-md mx-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search here..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <button className="flex flex-col items-center text-gray-700 hover:text-teal-600">
                <User className="w-5 h-5" />
                <span className="text-xs mt-1">Profile</span>
              </button>
              <button className="flex flex-col items-center text-gray-700 hover:text-teal-600">
                <Heart className="w-5 h-5" />
                <span className="text-xs mt-1">Wishlist</span>
              </button>
              <button className="flex flex-col items-center text-gray-700 hover:text-teal-600">
                <ShoppingCart className="w-5 h-5" />
                <span className="text-xs mt-1">Cart</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center text-sm text-gray-600">
            <a href="#" className="text-teal-600 hover:text-teal-700">Home</a>
            <span className="mx-2">/</span>
            <a href="#" className="text-teal-600 hover:text-teal-700">Cart</a>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Checkout</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section - Order Summary & Delivery Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
                <div className="ml-3 w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {orderItems.length}
                </div>
              </div>

              <div className="space-y-4">
                {orderItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between pb-4 border-b border-gray-200 last:border-0">
                    <div className="flex items-center space-x-4">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-1">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-600">Color : {item.color}</p>
                      </div>
                    </div>
                    <div className="text-lg font-bold text-gray-900">
                      ${item.price.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Information */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Delivery Infromation</h3>
                <button className="text-teal-600 hover:text-teal-700 text-sm font-medium">
                  Edit
                </button>
              </div>

              <div className="space-y-2 text-sm text-gray-700">
                <p className="font-semibold text-gray-900">{deliveryInfo.name}</p>
                <p>{deliveryInfo.phone}</p>
                <p>{deliveryInfo.address}</p>
                <p>{deliveryInfo.email}</p>
              </div>
            </div>
          </div>

          {/* Right Section - Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Summary</h3>

              {/* Apply Discount */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Apply Discount
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter Coupon Code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Sub Total</span>
                  <span className="font-medium text-gray-900">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax (10%)</span>
                  <span className="font-medium text-gray-900">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className="font-medium text-gray-900">${shipping.toFixed(2)}</span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between text-base font-bold text-gray-900 pt-4 border-t border-gray-200 mb-6">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>

              {/* Payment Method */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Payment method</h4>
                <p className="text-sm text-gray-700">Debit Card</p>
              </div>

              {/* Delivery Info Points */}
              <div className="mb-6 space-y-1 text-sm text-gray-700">
                <p>• Estimated delivery: 5-7 business days</p>
                <p>• Free returns within 30 days</p>
                <p>• 100% secure payment</p>
              </div>

              {/* Confirm Order Button */}
              <button
                onClick={handleConfirmOrder}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-md font-medium transition-colors"
              >
                Confirm order
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Order Confirmed Modal */}
      {showOrderConfirmedModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative">
            {/* Close Button */}
            <button
              onClick={() => setShowOrderConfirmedModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Modal Content */}
            <div className="p-8">
              {/* Success Icon */}
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center">
                  <Check className="w-10 h-10 text-teal-600" />
                </div>
              </div>

              {/* Title & Message */}
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
                Order Confirmed
              </h2>
              <p className="text-gray-600 text-center mb-8">
                Thank you for your order!
              </p>

              {/* Order Number & Delivery Date */}
              <div className="flex justify-between items-start mb-8 pb-6 border-b border-gray-200">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Order Number</p>
                  <p className="text-xl font-bold text-teal-600">#ORD533916</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 mb-1">Estimated delivery</p>
                  <p className="text-lg font-semibold text-gray-900">04/10/2025</p>
                </div>
              </div>

              {/* Progress Tracker */}
              <div className="mb-8">
                <div className="flex items-center justify-between relative">
                  {/* Progress Line */}
                  <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-200 -z-10"></div>
                  <div className="absolute top-6 left-0 w-1/3 h-0.5 bg-teal-600 -z-10"></div>

                  {/* Step 1 - Ordered */}
                  <div className="flex flex-col items-center flex-1">
                    <div className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center mb-2">
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-sm font-semibold text-gray-900">Ordered</p>
                  </div>

                  {/* Step 2 - Processing */}
                  <div className="flex flex-col items-center flex-1">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                      <Package className="w-6 h-6 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500">Processing</p>
                  </div>

                  {/* Step 3 - Delivered */}
                  <div className="flex flex-col items-center flex-1">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                      <Truck className="w-6 h-6 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500">Delivered</p>
                  </div>
                </div>
              </div>

              {/* Email Notification Info */}
              <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
                <Mail className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-teal-900">
                  We've sent a confirmation email with your order details and tracking information.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button

                  onClick={() => navigate('/track-order')}
            
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-lg font-medium transition-colors"
                >
                  Track your order
                </button>
                <button
                  onClick={handleContinueShopping}
                  className="w-full border-2 border-gray-300 text-gray-700 hover:bg-gray-50 py-3 rounded-lg font-medium transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
            {/* Newsletter */}
            <div>
              <div className="w-10 h-10 bg-teal-600 rounded flex items-center justify-center text-white font-bold text-xl mb-6">
                R
              </div>
              <p className="text-gray-400 mb-4">
                Be the first to receive all the recent updates, articles, and valuable materials.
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

            {/* Footer Links */}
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