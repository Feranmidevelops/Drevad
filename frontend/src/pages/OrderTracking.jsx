
import { Search, User, Heart, ShoppingCart, CheckCircle2, Clock, Truck, CheckCircle } from 'lucide-react';

export default function OrderTrackingPage() {
  const deliveryInfo = {
    name: 'Oluwaseun Adeyemi',
    phone: '+234 801 234 5678',
    address: '16 Admiralty way, Lekki Phase 1, Lagos, Lagos state',
    email: 'Oluwaseun@gmail.com'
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
            <a href="#" className="text-teal-600 hover:text-teal-700">Checkout</a>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Order tracking</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-teal-600 to-teal-700 rounded-t-xl p-8 text-white">
          <h1 className="text-2xl font-bold mb-2">Order Tracking</h1>
          <p className="text-teal-100">Order #ORD533916</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-b-xl shadow-sm">
          {/* Order Status Header */}
          <div className="p-8 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Order Confirmed</h2>
                <p className="text-sm text-gray-600">Estimated 04/10/2025</p>
              </div>
              <div className="flex items-center space-x-2 text-teal-600">
                <CheckCircle className="w-5 h-5" />
                <span className="font-semibold">On Track</span>
              </div>
            </div>
          </div>

          {/* Confirmation Message */}
          <div className="p-8 border-b border-gray-200">
            <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-teal-900 mb-1">Your order has been confirmed!</p>
                <p className="text-sm text-teal-800">Tracking number: TRK12345678</p>
              </div>
            </div>
          </div>

          {/* Progress Tracker */}
          <div className="p-8 border-b border-gray-200">
            <div className="flex items-center justify-between relative">
              {/* Progress Line - Full background */}
              <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 -z-10"></div>
              {/* Progress Line - Active part (only first segment) */}
              <div className="absolute top-6 left-0 w-0 h-1 bg-teal-600 -z-10"></div>

              {/* Step 1 - Order confirmed */}
              <div className="flex flex-col items-center flex-1">
                <div className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm font-semibold text-gray-900">Order confirmed</p>
              </div>

              {/* Step 2 - Order Processing */}
              <div className="flex flex-col items-center flex-1">
                <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mb-3">
                  <Clock className="w-6 h-6 text-gray-500" />
                </div>
                <p className="text-sm text-gray-500">Order Processing</p>
              </div>

              {/* Step 3 - Order shipped */}
              <div className="flex flex-col items-center flex-1">
                <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mb-3">
                  <Truck className="w-6 h-6 text-gray-500" />
                </div>
                <p className="text-sm text-gray-500">Order shipped</p>
              </div>

              {/* Step 4 - Order Delivered */}
              <div className="flex flex-col items-center flex-1">
                <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mb-3">
                  <CheckCircle className="w-6 h-6 text-gray-500" />
                </div>
                <p className="text-sm text-gray-500">Order Delivered</p>
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="p-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Delivery Infromation</h3>
            <div className="space-y-1 text-sm text-gray-700">
              <p className="font-semibold text-gray-900">{deliveryInfo.name}</p>
              <p>{deliveryInfo.phone}</p>
              <p>{deliveryInfo.address}</p>
              <p>{deliveryInfo.email}</p>
            </div>
          </div>

          {/* Support Link */}
          <div className="px-8 pb-8">
            <p className="text-center text-sm text-gray-600">
              Need help?{' '}
              <a href="#" className="text-teal-600 hover:text-teal-700 font-medium">
                Contact support
              </a>
            </p>
          </div>
        </div>
      </div>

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