
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Star, ShoppingBag, Clock } from 'lucide-react';
import Header from '../components/Header';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/products').then(({ products }) => setProducts(products)).catch(() => setProducts([]));
  }, []);

  const handleAddToCart = (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    addToCart(productId, 1).catch((err) => alert(err.message));
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Banner */}
        <div className="relative bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl overflow-hidden mb-12 h-80">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200&h=400&fit=crop"
              alt="Hero"
              className="w-full h-full object-cover opacity-50"
            />
          </div>
          <div className="relative h-full pl-20 flex items-center px-12">
            <div className="text-white max-w-xl">
              <div className="text-teal-400 text-sm font-semibold mb-2 uppercase tracking-wide">
                Rishimck
              </div>
              <h1 className="text-5xl font-bold mb-6 leading-tight">
                Discover all the<br />latest arrivals
              </h1>
              <button className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-md font-medium transition-colors">
                Shop now
              </button>
            </div>
          </div>
          
          {/* Navigation Arrows */}
          <button className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100">
            <ChevronLeft className="w-6 h-6 text-gray-800" />
          </button>
          <button className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100">
            <ChevronRight className="w-6 h-6 text-gray-800" />
          </button>
        </div>

        {/* Shop by Category */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Shop by Category</h2>
          <p className="text-gray-600 mb-6">Explore our curated collections across different categories</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div 
               onClick={() => navigate('/electronics')}
            className="relative rounded-xl overflow-hidden h-64 group cursor-pointer">
              <img
                src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&h=400&fit=crop"
                alt="Electronics"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6">
                <h3 className="text-white text-2xl font-bold mb-1">Electronics</h3>
                <p className="text-gray-300 text-sm">Explore top picks and new arrivals</p>
              </div>
            </div>

            <div
              onClick={() => navigate('/fashion')}
              className="relative rounded-xl overflow-hidden h-64 group cursor-pointer"
            >
              <img
                src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=400&fit=crop"
                alt="Fashion"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6">
                <h3 className="text-white text-2xl font-bold mb-1">Fashion</h3>
                <p className="text-gray-300 text-sm">Explore top picks and new arrivals</p>
              </div>
            </div>

            <div
              onClick={() => navigate('/groceries')}
              className="relative rounded-xl overflow-hidden h-64 group cursor-pointer"
            >
              <img
                src="https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=600&h=400&fit=crop"
                alt="Groceries"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6">
                <h3 className="text-white text-2xl font-bold mb-1">Groceries</h3>
                <p className="text-gray-300 text-sm">Explore top picks and new arrivals</p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Featured products</h2>
              <p className="text-gray-600">Handpicked selections just for you</p>
            </div>
            <div className="flex space-x-2">
              <button className="p-2 rounded-full border border-gray-300 hover:bg-gray-100">
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 rounded-full border border-gray-300 hover:bg-gray-100">
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(0, 12).map((product) => (
              <div
                key={product.id}
                onClick={() => navigate(`/product/${product.id}`)}
                className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className="aspect-square bg-gray-100 relative">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-gray-900 font-medium mb-1">{product.name}</h3>
                  <div className="flex items-center mb-2">
                    <div className="flex items-center text-yellow-400 mr-2">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm text-gray-700 ml-1">{product.rating}</span>
                    </div>
                    <span className="text-sm text-gray-500">({product.reviews_count})</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900 mb-3">${Number(product.price).toFixed(2)}</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleAddToCart(product.id); }}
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

        {/* Flash Sales */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Flash sales</h2>
              <p className="text-gray-600">Don't miss out on incredible deals. Shop now and save big on selected items.</p>
            </div>
            <button className="flex items-center space-x-2 text-teal-600 hover:text-teal-700 font-medium">
              <Clock className="w-4 h-4" />
              <span>Limited Time Offer</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Foods & Groceries */}
            <div className="relative rounded-xl overflow-hidden  group cursor-pointer">
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&h=600&fit=crop"
                alt="Foods & Groceries"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-8">
                <h3 className="text-white text-3xl font-bold mb-4">Foods & Groceries</h3>
                <button className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-md font-medium w-fit transition-colors">
                  Shop now
                </button>
              </div>
            </div>

            {/* Right Column */}
            <div className="grid grid-rows-2 gap-6">
              {/* Home Appliances */}
              <div className="relative rounded-xl overflow-hidden group cursor-pointer">
                <img
                  src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=300&fit=crop"
                  alt="Home appliances"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 right-4 bg-teal-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  UP TO 80% OFF
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6">
                  <h3 className="text-white text-2xl font-bold">Home appliances</h3>
                </div>
              </div>

              {/* Fashion */}
              <div className="relative rounded-xl overflow-hidden group cursor-pointer">
                <img
                  src="https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&h=300&fit=crop"
                  alt="Fashion"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6">
                  <h3 className="text-white text-2xl font-bold">Fashion</h3>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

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