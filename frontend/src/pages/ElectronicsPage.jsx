
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingCart, Star, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ElectronicsPage() {
    
    const navigate = useNavigate();

  const [priceMin, setPriceMin] = useState('5,000');
  const [priceMax, setPriceMax] = useState('100,000');
  const [selectedBrands, setSelectedBrands] = useState([]);

  const categories = [
    'Wearables',
    'Home Appliances',
    'Cameras',
    'Mobile phones & Accessories',
    'Audio Devices'
  ];

  const brands = [
    { id: 'scanfrost', name: 'Scanfrost' },
    { id: 'lg', name: 'LG' },
    { id: 'hisense', name: 'HiSense' },
    { id: 'honeywell', name: 'Honeywell' },
    { id: 'golden-penny', name: 'Golden penny' },
    { id: 'brands', name: 'Brands' }
  ];

  const products = [
    {
      id: 1,
      name: 'Smart watch',
      price: '$5,000',
      rating: 4.5,
      reviews: 91,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
      favorite: false
    },
    {
      id: 2,
      name: '180MP Sony Camera',
      price: '$5,000',
      rating: 4.5,
      reviews: 91,
      image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop',
      favorite: true
    },
    {
      id: 3,
      name: 'LG 150KG standing Freezer',
      price: '$5,000',
      rating: 4.5,
      reviews: 91,
      image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400&h=400&fit=crop',
      favorite: false
    },
    {
      id: 4,
      name: 'Double burner Binatone cooker',
      price: '$5,000',
      rating: 4.5,
      reviews: 91,
      image: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=400&h=400&fit=crop',
      favorite: false
    },
    {
      id: 5,
      name: '18KVA Panasonic Microwave',
      price: '$5,000',
      rating: 4.5,
      reviews: 91,
      image: 'https://images.unsplash.com/photo-1585659722992-ebc0ce387f50?w=400&h=400&fit=crop',
      favorite: false
    },
    {
      id: 6,
      name: '80KG Hisense washing machine',
      price: '$5,000',
      rating: 4.5,
      reviews: 91,
      image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=400&h=400&fit=crop',
      favorite: false
    },
    {
      id: 7,
      name: 'Apple iphone 13',
      price: '$5,000',
      rating: 4.5,
      reviews: 91,
      image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop',
      favorite: false
    },
    {
      id: 8,
      name: 'P79 wireless headset',
      price: '$5,000',
      rating: 4.5,
      reviews: 91,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
      favorite: false
    },
    {
      id: 9,
      name: 'Singer Stellar 55" 4K UHD Television',
      price: '$5,000',
      rating: 4.5,
      reviews: 91,
      image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=400&fit=crop',
      favorite: false
    }
  ];

  const toggleBrand = (brandId) => {
    setSelectedBrands(prev =>
      prev.includes(brandId)
        ? prev.filter(id => id !== brandId)
        : [...prev, brandId]
    );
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
            <a 

            onClick={() => navigate('/')}

            href="#" className="text-teal-600 hover:text-teal-700">Home</a>
            <span className="mx-2">/</span>
            <span className="text-gray-900">Electronics</span>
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
              <h2 className="text-lg font-bold text-gray-900 mb-4">Electronics</h2>
              <ul className="space-y-3">
                {categories.map((category, index) => (
                  <li key={index}>
                    <a href="#" className="text-gray-700 hover:text-teal-600 text-sm">
                      {category}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Range */}
            <div className="bg-white rounded-lg p-6 mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Price range</h3>
              <div className="mb-4">
                <input
                  type="range"
                  min="0"
                  max="100000"
                  className="w-full h-2 bg-teal-600 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="text"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            {/* Brands Filter */}
            <div className="bg-white rounded-lg p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Brands</h3>
              <div className="space-y-3">
                {brands.map((brand) => (
                  <label key={brand.id} className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand.id)}
                      onChange={() => toggleBrand(brand.id)}
                      className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                    />
                    <span className="ml-3 text-sm text-gray-700">{brand.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <main className="col-span-9">
            <div className="grid grid-cols-3 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-lg overflow-hidden hover:shadow-lg transition-shadow relative group"
                >
                  {/* Wishlist Icon */}
                  <button className="absolute top-3 right-3 z-10 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-100">
                    <Heart
                      className={`w-4 h-4 ${
                        product.favorite ? 'fill-red-500 text-red-500' : 'text-gray-600'
                      }`}
                    />
                  </button>

                  {/* Product Image */}
                  <div className="aspect-square bg-gray-100 relative overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <h3 className="text-gray-900 font-medium mb-2 text-sm">
                      {product.name}
                    </h3>
                    <p className="text-lg font-bold text-gray-900 mb-2">{product.price}</p>
                    <div className="flex items-center mb-3">
                      <div className="flex items-center text-yellow-400 mr-2">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-sm text-gray-700 ml-1">{product.rating}</span>
                      </div>
                      <span className="text-sm text-gray-500">({product.reviews})</span>
                    </div>
                    <button 

                    onClick={() => navigate(`/product/${product.id}`)}

                    className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-md flex items-center justify-center space-x-2 transition-colors">
                      <ShoppingBag className="w-4 h-4" />
                      <span className="text-sm font-medium">Add to Cart</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-center space-x-2 mt-8">
              <button className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-1">
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              
              <button className="px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">
                1
              </button>
              <button className="px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">
                2
              </button>
              <button className="px-3 py-2 bg-teal-600 text-white rounded-md text-sm">
                3
              </button>
              <span className="px-2 text-gray-500">...</span>
              <button className="px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">
                10
              </button>
              <button className="px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">
                11
              </button>
              <button className="px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">
                12
              </button>

              <button className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-1">
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </main>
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