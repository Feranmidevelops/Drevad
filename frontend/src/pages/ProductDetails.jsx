import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingCart, Minus, Plus, Star, ShoppingBag } from 'lucide-react';

export default function ProductDetailPage() {
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('white');
  const [activeTab, setActiveTab] = useState('description');

  const colors = [
    { name: 'white', value: '#FFFFFF', border: true },
    { name: 'pink', value: '#E91E63' },
    { name: 'blue', value: '#1E40AF' },
    { name: 'yellow', value: '#FDE047' },
    { name: 'beige', value: '#F5DEB3' }
  ];

  const relatedProducts = [
    {
      id: 1,
      name: 'P77 wireless headset',
      price: '$3,000',
      rating: 4.5,
      reviews: 11,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop'
    },
    {
      id: 2,
      name: 'Smart watch',
      price: '$5,000',
      rating: 4.5,
      reviews: 11,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop'
    },
    {
      id: 3,
      name: 'Smart watch',
      price: '$5,000',
      rating: 4.5,
      reviews: 11,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop'
    },
    {
      id: 4,
      name: 'Smart watch',
      price: '$5,000',
      rating: 4.5,
      reviews: 11,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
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
                  placeholder="Search here"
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
          <a href="#" className="text-teal-600 hover:text-teal-700">Mobile phones</a>
          <span className="mx-2">/</span>
          <span className="text-gray-900">Apple iphone 13</span>
        </div>
      </div>

      {/* Product Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Product Image */}
          <div className="flex items-center justify-center bg-gray-100 rounded-2xl  p-2">
            <img
              src="https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&h=600&fit=crop"
              alt="Apple iPhone 13"
              className="max-w-full h-auto rounded-xl"
            />
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Apple iphone 13</h1>
            <p className="text-gray-600 mb-3">iphone 13 dual camera</p>

            {/* Rating */}
            <div className="flex items-center mb-4">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="ml-2 text-sm text-gray-600">(121)</span>
            </div>

            {/* Price */}
            <div className="text-3xl font-bold text-gray-900 mb-6">$5,000</div>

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
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 mb-6">
              <button 
              
              className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-md font-medium transition-colors">
                Buy Now
              </button>
              <button 
              onClick={() => navigate('/cart')}
              className="flex-1 border-2 border-teal-600 text-teal-600 hover:bg-teal-50 py-3 rounded-md font-medium transition-colors">
                Add to Cart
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
                  Experience unmatched power and elegance with the iPhone 13. Featuring a 6.7-inch Super Retina XDR display with ProMotion for up to 120Hz refresh rate, advanced triple-camera system, it's built for stunning photos and videos.
                </p>

                <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Features:</h3>
                <ul className="space-y-2 text-gray-700">
                  <li>• Display: 6.7-inch Super Retina XDR OLED display with ProMotion for up to 120Hz refresh rate.</li>
                  <li>• Processor: Powered by the A15 Bionic chip with 6-core CPU, ensuring top-tier speed, efficiency, and performance.</li>
                  <li>• Camera System: Pro camera system with 12MP triple-lens setup (Telephoto, Wide, Ultra Wide) + LiDAR Scanner. Featured Night mode, Cinematic mode, Smart HDR 4, and 4K Dolby Vision HDR recording for professional-grade photos and videos.</li>
                  <li>• Front Camera: 12MP TrueDepth camera with Night mode and 4K video recording.</li>
                  <li>• Storage Options: Available in 128GB, 256GB, 512GB, and 1TB.</li>
                  <li>• Battery Life: All-day battery with up to 28 hours of video playback. Supports MagSafe wireless charging and fast charging.</li>
                  <li>• Design: Surgical-grade stainless steel frame with Ceramic Shield front cover, water and dust resistance (IP68 rated).</li>
                  <li>• Operating System: Runs on iOS 15, upgradeable to the latest iOS version with advanced privacy and customization features.</li>
                  <li>• 5G Connectivity: Superfast 5G for high-speed downloads, streaming, and gaming.</li>
                </ul>
              </div>
            )}
            {activeTab === 'specification' && (
              <div className="text-gray-700">
                <p>Specifications content goes here...</p>
              </div>
            )}
            {activeTab === 'reviews' && (
              <div className="text-gray-700">
                <p>Reviews content goes here...</p>
              </div>
            )}
          </div>
        </div>

        {/* Related Items */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Related Items</h2>
          
          {/* First Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {relatedProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-gray-100 relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-gray-900 font-medium mb-1">{product.name}</h3>
                  <p className="text-lg font-bold text-gray-900 mb-2">{product.price}</p>
                  <div className="flex items-center mb-3">
                    <div className="flex items-center text-yellow-400 mr-2">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm text-gray-700 ml-1">{product.rating}</span>
                    </div>
                    <span className="text-sm text-gray-500">({product.reviews})</span>
                  </div>
                  <button className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-md flex items-center justify-center space-x-2 transition-colors">
                    <ShoppingBag className="w-4 h-4" />
                    <span className="text-sm font-medium">Add to Cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Second Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((product) => (
              <div key={`${product.id}-2`} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-gray-100 relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-gray-900 font-medium mb-1">{product.name}</h3>
                  <p className="text-lg font-bold text-gray-900 mb-2">{product.price}</p>
                  <div className="flex items-center mb-3">
                    <div className="flex items-center text-yellow-400 mr-2">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm text-gray-700 ml-1">{product.rating}</span>
                    </div>
                    <span className="text-sm text-gray-500">({product.reviews})</span>
                  </div>
                  <button className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-md flex items-center justify-center space-x-2 transition-colors">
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