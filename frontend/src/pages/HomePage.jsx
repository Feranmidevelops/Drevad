
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Star, ShoppingBag } from 'lucide-react';
import Header from '../components/Header';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const HERO_SLIDE_INTERVAL_MS = 2000;

const HERO_SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200&h=400&fit=crop',
    eyebrow: 'Drevad',
    title: (
      <>
        Discover all the
        <br />
        latest arrivals
      </>
    ),
    cta: 'Shop now',
    path: '/electronics',
  },
  {
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=1200&h=400&fit=crop',
    eyebrow: 'Drevad',
    title: (
      <>
        Elevate your
        <br />
        everyday style
      </>
    ),
    cta: 'Shop now',
    path: '/fashion',
  },
  {
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=400&fit=crop',
    eyebrow: 'Drevad',
    title: (
      <>
        Fresh groceries,
        <br />
        delivered fast
      </>
    ),
    cta: 'Shop now',
    path: '/groceries',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [busyIds, setBusyIds] = useState(new Set());
  const [heroIndex, setHeroIndex] = useState(0);

  const fetchProducts = () =>
    api
      .get('/products')
      .then(({ products }) => {
        setProducts(products);
        setStatus('success');
      })
      .catch(() => setStatus('error'));

  const retryLoadProducts = () => {
    setStatus('loading');
    fetchProducts();
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((i) => (i + 1) % HERO_SLIDES.length);
    }, HERO_SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const goToPrevSlide = () => setHeroIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const goToNextSlide = () => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length);
  const slide = HERO_SLIDES[heroIndex];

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

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Banner */}
        <div className="relative bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl overflow-hidden mb-12 h-72 sm:h-80">
          <div className="absolute inset-0">
            <img
              src={slide.image}
              alt=""
              className="w-full h-full object-cover opacity-50 transition-opacity duration-500"
            />
          </div>
          <div className="relative h-full flex items-center px-12">
            <div className="text-white max-w-xl">
              <div className="text-teal-400 text-xs sm:text-sm font-semibold mb-2 uppercase tracking-wide">
                {slide.eyebrow}
              </div>
              <h1 className="text-2xl sm:text-5xl font-bold mb-4 sm:mb-6 leading-tight">
                {slide.title}
              </h1>
              <button
                onClick={() => navigate(slide.path)}
                className="press bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-md font-medium text-sm sm:text-base transition-colors"
              >
                {slide.cta}
              </button>
            </div>
          </div>

          {/* Navigation Arrows */}
          <button
            onClick={goToPrevSlide}
            aria-label="Previous slide"
            className="press absolute left-2 sm:left-4 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-1.5 sm:p-2 shadow-lg hover:bg-gray-100"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800" />
          </button>
          <button
            onClick={goToNextSlide}
            aria-label="Next slide"
            className="press absolute right-2 sm:right-4 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-1.5 sm:p-2 shadow-lg hover:bg-gray-100"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800" />
          </button>

          {/* Slide indicators */}
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`press w-2.5 h-2.5 rounded-full ${i === heroIndex ? 'bg-teal-400' : 'bg-white/50 hover:bg-white/80'}`}
              />
            ))}
          </div>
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
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Featured products</h2>
            <p className="text-gray-600">Handpicked selections just for you</p>
          </div>

          {status === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
              <p className="text-red-700 mb-3">Couldn't load products. Please check your connection.</p>
              <button
                onClick={retryLoadProducts}
                className="press bg-white border border-red-300 text-red-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-red-50"
              >
                Try again
              </button>
            </div>
          )}

          {status !== 'error' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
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
                  <div className="p-2 sm:p-4">
                    <h3 className="text-gray-900 font-medium mb-1 text-sm sm:text-base truncate">{product.name}</h3>
                    <div className="flex items-center mb-2">
                      <div className="flex items-center text-yellow-400 mr-2">
                        <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                        <span className="text-xs sm:text-sm text-gray-700 ml-1">{product.rating}</span>
                      </div>
                      <span className="text-xs sm:text-sm text-gray-500">({product.reviews_count})</span>
                    </div>
                    <p className="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3">₦{Number(product.price).toFixed(2)}</p>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAddToCart(product.id); }}
                      disabled={busyIds.has(product.id)}
                      className="press w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-1.5 sm:py-2 rounded-md flex items-center justify-center space-x-1.5 sm:space-x-2 transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="text-xs sm:text-sm font-medium">Add to Cart</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Explore More */}
        <section className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Explore more</h2>
            <p className="text-gray-600">More ways to shop across our catalog</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Foods & Groceries */}
            <div
              onClick={() => navigate('/groceries')}
              className="relative rounded-xl overflow-hidden group cursor-pointer"
            >
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&h=600&fit=crop"
                alt="Foods & Groceries"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-8">
                <h3 className="text-white text-3xl font-bold">Foods & Groceries</h3>
              </div>
            </div>

            {/* Right Column */}
            <div className="grid grid-rows-2 gap-6">
              {/* Home Appliances - decorative only, no matching category */}
              <div className="relative rounded-xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=300&fit=crop"
                  alt="Home appliances"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6">
                  <h3 className="text-white text-2xl font-bold">Home appliances</h3>
                </div>
              </div>

              {/* Fashion */}
              <div
                onClick={() => navigate('/fashion')}
                className="relative rounded-xl overflow-hidden group cursor-pointer"
              >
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