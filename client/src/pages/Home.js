import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Truck, Shield, Star, CheckCircle, PhoneCall } from 'lucide-react';
import api from '../services/api';
import HeroCarousel from '../components/home/HeroCarousel';
import ProductCard from '../components/home/ProductCard';
import useProductStore from '../store/productStore';
import useComboStore from '../store/comboStore';
import SubscriptionModal from '../components/SubscriptionModal';
import toast from 'react-hot-toast';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const { products, loading, initProducts } = useProductStore();
  const { combos, loading: combosLoading, initCombos } = useComboStore();
  const [subscriptionModal, setSubscriptionModal] = useState({
    isOpen: false,
    plan: null
  });

  useEffect(() => {
    // Only initialize products if none exist to prevent duplicate API calls
    if (products.length === 0) {
      initProducts();
    }
    // Only initialize combos if none exist to prevent duplicate API calls
    if (combos.length === 0) {
      initCombos();
    }
  }, [initProducts, initCombos, products.length, combos.length]);

  useEffect(() => {
    if (products.length > 0) {
      // Filter featured products or show first 8 products if no featured products
      const featured = products.filter(p => p.isFeatured || p.featured);
      setFeaturedProducts(featured.length > 0 ? featured.slice(0, 8) : products.slice(0, 8));
    }
  }, [products]);

  const showCombos = combosLoading || combos.length > 0;
  const displayCombos = combos.slice(0, 8);

  // Handle milk subscription - open modal
  const handleMilkSubscription = (plan) => {
    setSubscriptionModal({
      isOpen: true,
      plan: plan
    });
  };

  // Handle successful subscription
  const handleSubscriptionSuccess = () => {
    setSubscriptionModal({
      isOpen: false,
      plan: null
    });
    // Could refresh user data or redirect to profile here
  };

  // Close subscription modal
  const closeSubscriptionModal = () => {
    setSubscriptionModal({
      isOpen: false,
      plan: null
    });
  };

  return (
    <div className="w-full min-h-screen overflow-x-hidden">
      {/* Hero Carousel */}
      <div className="w-full">
        <HeroCarousel />
      </div>

      {/* Old Hero Section - Removed and replaced with HeroBanner */}
      {/* <section className="bg-gradient-to-r from-primary-50 to-primary-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl font-bold text-gray-900 mb-6">
                Fresh Farm Produce
                <span className="block text-primary-600">Delivered to Your Doorstep</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Connect directly with local farmers for fresh, organic, and sustainable groceries.
                Support local farming while enjoying the best quality produce.
              </p>
              <div className="flex space-x-4">
                <Link to="/products" className="btn-primary text-lg px-8 py-3">
                  Shop Now <ArrowRight className="inline ml-2 w-5 h-5" />
                </Link>
                <Link to="/about" className="btn-secondary text-lg px-8 py-3">
                  Learn More
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              <img
                src="/images/banners/hero-banner-2.svg"
                alt="Fresh Vegetables"
                className="rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section> */}

      {/* Features Section */}
      <section className="w-full py-8 xs:py-10 sm:py-12 md:py-16 lg:py-20 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 xs:gap-6 sm:gap-8 md:gap-10">
            <div className="text-center p-4 xs:p-5 sm:p-6 rounded-xl transition-all duration-300 hover:bg-gradient-to-br hover:from-green-600 hover:to-green-700 hover:text-white hover:shadow-2xl hover:scale-105 group cursor-pointer border border-gray-100 hover:border-green-600">
              <div className="inline-flex items-center justify-center w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 bg-primary-100 rounded-full mb-3 xs:mb-4 group-hover:bg-white/20 transition-all duration-300 group-hover:scale-110">
                <Leaf className="w-6 h-6 xs:w-7 xs:h-7 sm:w-8 sm:h-8 text-primary-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-base xs:text-lg font-semibold mb-2 group-hover:text-white">🌿 100% Organic</h3>
              <p className="text-sm xs:text-base text-gray-600 group-hover:text-green-100 leading-relaxed">Certified organic produce from verified farms</p>
            </div>
            <div className="text-center p-4 xs:p-5 sm:p-6 rounded-xl transition-all duration-300 hover:bg-gradient-to-br hover:from-blue-600 hover:to-blue-700 hover:text-white hover:shadow-2xl hover:scale-105 group cursor-pointer border border-gray-100 hover:border-blue-600">
              <div className="inline-flex items-center justify-center w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 bg-primary-100 rounded-full mb-3 xs:mb-4 group-hover:bg-white/20 transition-all duration-300 group-hover:scale-110">
                <Truck className="w-6 h-6 xs:w-7 xs:h-7 sm:w-8 sm:h-8 text-primary-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-base xs:text-lg font-semibold mb-2 group-hover:text-white">🚚 Fast Delivery</h3>
              <p className="text-sm xs:text-base text-gray-600 group-hover:text-blue-100 leading-relaxed">Same-day delivery for orders before 2 PM</p>
            </div>
            <div className="text-center p-4 xs:p-5 sm:p-6 rounded-xl transition-all duration-300 hover:bg-gradient-to-br hover:from-purple-600 hover:to-purple-700 hover:text-white hover:shadow-2xl hover:scale-105 group cursor-pointer border border-gray-100 hover:border-purple-600">
              <div className="inline-flex items-center justify-center w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 bg-primary-100 rounded-full mb-3 xs:mb-4 group-hover:bg-white/20 transition-all duration-300 group-hover:scale-110">
                <Shield className="w-6 h-6 xs:w-7 xs:h-7 sm:w-8 sm:h-8 text-primary-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-base xs:text-lg font-semibold mb-2 group-hover:text-white">✅ Quality Assured</h3>
              <p className="text-sm xs:text-base text-gray-600 group-hover:text-purple-100 leading-relaxed">Freshness guaranteed or money back</p>
            </div>
            <div className="text-center p-4 xs:p-5 sm:p-6 rounded-xl transition-all duration-300 hover:bg-gradient-to-br hover:from-orange-600 hover:to-orange-700 hover:text-white hover:shadow-2xl hover:scale-105 group cursor-pointer border border-gray-100 hover:border-orange-600">
              <div className="inline-flex items-center justify-center w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 bg-primary-100 rounded-full mb-3 xs:mb-4 group-hover:bg-white/20 transition-all duration-300 group-hover:scale-110">
                <Star className="w-6 h-6 xs:w-7 xs:h-7 sm:w-8 sm:h-8 text-primary-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-base xs:text-lg font-semibold mb-2 group-hover:text-white">💰 Best Prices</h3>
              <p className="text-sm xs:text-base text-gray-600 group-hover:text-orange-100 leading-relaxed">Direct from farmers, no middlemen</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mixed Household Combos - hidden by request */}

      {/* Milk Subscription Section */}
      <section className="w-full py-12 xs:py-16 sm:py-20 md:py-24 bg-gradient-to-br from-blue-50 to-white border-t border-b border-blue-100">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-8 xs:mb-10 sm:mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <span className="text-3xl">🥛</span>
            </div>
            <h2 className="text-3xl xs:text-4xl sm:text-5xl font-bold text-gray-900 mb-3 xs:mb-4">
              Daily Milk Subscription
            </h2>
            <p className="text-lg xs:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto">
              Choose your milk plan for the next 30 days and enjoy fresh, farm-fresh milk delivered daily to your doorstep
            </p>
          </div>

          {/* Subscription Plans */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 xs:gap-8 max-w-4xl mx-auto">
            {/* 1 Liter Plan */}
            <div className="relative group">
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 overflow-hidden">
                {/* Popular Badge */}
                <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium z-10">
                  Most Popular
                </div>

                {/* Plan Content */}
                <div className="p-6 xs:p-8">
                  {/* Plan Icon */}
                  <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6 mx-auto">
                    <span className="text-3xl">🥛</span>
                  </div>

                  {/* Plan Details */}
                  <div className="text-center mb-6">
                    <h3 className="text-2xl xs:text-3xl font-bold text-gray-900 mb-2">1 Liter per Day</h3>
                    <p className="text-gray-600 text-sm xs:text-base">Fresh milk delivered daily for next 30 days</p>
                  </div>

                  {/* Price */}
                  <div className="text-center mb-6">
                    <div className="flex items-center justify-center">
                      <span className="text-4xl xs:text-5xl font-bold text-green-600">₹1,600</span>
                      <span className="text-gray-500 ml-2">/month</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">Save compared to daily purchase</p>
                  </div>

                  {/* Features */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Fresh farm milk daily</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Doorstep delivery</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Flexible delivery slots</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Quality guaranteed</span>
                    </div>
                  </div>

                  {/* Subscribe Button */}
                  <button
                    onClick={() => handleMilkSubscription('1L')}
                    disabled={subscriptionModal.isOpen && subscriptionModal.plan === '1L'}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    {subscriptionModal.isOpen && subscriptionModal.plan === '1L' ? 'Opening...' : 'Subscribe Now'}
                  </button>
                  <a
                    href="tel:+918500620504"
                    className="mt-3 inline-flex items-center justify-center w-full text-sm font-semibold text-green-700 hover:text-green-800"
                  >
                    <PhoneCall className="w-4 h-4 mr-2" />
                    Call & Order: +91 8500620504
                  </a>
                </div>
              </div>
            </div>

            {/* 0.5 Liter Plan */}
            <div className="relative group">
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 overflow-hidden">
                {/* Plan Content */}
                <div className="p-6 xs:p-8">
                  {/* Plan Icon */}
                  <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6 mx-auto">
                    <span className="text-2xl">🥛</span>
                  </div>

                  {/* Plan Details */}
                  <div className="text-center mb-6">
                    <h3 className="text-2xl xs:text-3xl font-bold text-gray-900 mb-2">500 ML per Day</h3>
                    <p className="text-gray-600 text-sm xs:text-base">Perfect portion for smaller households</p>
                  </div>

                  {/* Price */}
                  <div className="text-center mb-6">
                    <div className="flex items-center justify-center">
                      <span className="text-4xl xs:text-5xl font-bold text-blue-600">₹800</span>
                      <span className="text-gray-500 ml-2">/month</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">Save compared to daily purchase</p>
                  </div>

                  {/* Features */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Fresh farm milk daily</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Doorstep delivery</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Flexible delivery slots</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Quality guaranteed</span>
                    </div>
                  </div>

                  {/* Subscribe Button */}
                  <button
                    onClick={() => handleMilkSubscription('0.5L')}
                    disabled={subscriptionModal.isOpen && subscriptionModal.plan === '0.5L'}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    {subscriptionModal.isOpen && subscriptionModal.plan === '0.5L' ? 'Opening...' : 'Subscribe Now'}
                  </button>
                  <a
                    href="tel:+918500620504"
                    className="mt-3 inline-flex items-center justify-center w-full text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    <PhoneCall className="w-4 h-4 mr-2" />
                    Call & Order: +91 85006 20504
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="text-center mt-8 xs:mt-10">
            <p className="text-sm text-gray-500 mb-4">
              📍 Delivery available in selected areas • 🚚 Free delivery on subscription • 📞 24/7 support
            </p>
            <p className="text-xs text-gray-400">
              *Prices are inclusive of delivery charges. Terms and conditions apply.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="w-full py-8 xs:py-10 sm:py-12 md:py-16 lg:py-20 bg-gray-50">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 xs:mb-10 sm:mb-12">
            <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-3 xs:mb-4 sm:mb-6">Featured Products</h2>
            <p className="text-base xs:text-lg sm:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Handpicked fresh produce from our local farmers
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 xs:gap-5 sm:gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="bg-gray-300 h-40 xs:h-44 sm:h-48 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 xs:gap-5 sm:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id || product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No featured products available at the moment.</p>
              <Link to="/products" className="text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block">
                Browse All Products
              </Link>
            </div>
          )}

          <div className="text-center mt-8 xs:mt-10 sm:mt-12">
            <Link to="/products" className="btn-primary text-sm xs:text-base sm:text-lg px-6 xs:px-7 sm:px-8 py-2.5 xs:py-3 inline-flex items-center justify-center">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full py-12 xs:py-16 sm:py-20 md:py-24 lg:py-28 bg-primary-600 text-white">
        <div className="w-full max-w-screen-lg mx-auto px-3 xs:px-4 sm:px-6 md:px-8 lg:px-10 text-center">
          <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold mb-4 xs:mb-5 sm:mb-6">Join the Vurksha Community</h2>
          <p className="text-base xs:text-lg sm:text-xl mb-6 xs:mb-7 sm:mb-8 leading-relaxed max-w-2xl mx-auto">
            Get exclusive deals, recipes, and updates about sustainable farming
          </p>
          <div className="flex flex-col xs:flex-row justify-center items-center gap-3 xs:gap-4 max-w-md xs:max-w-2xl mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full xs:flex-1 px-4 xs:px-5 sm:px-6 py-2.5 xs:py-3 rounded-lg text-gray-900 text-sm xs:text-base focus:outline-none focus:ring-2 focus:ring-white/50"
            />
            <button className="w-full xs:w-auto bg-white text-primary-600 px-6 xs:px-7 sm:px-8 py-2.5 xs:py-3 rounded-lg font-semibold hover:bg-gray-100 transition text-sm xs:text-base whitespace-nowrap">
              Subscribe
            </button>
          </div>
        </div>
      </section>

      {/* Subscription Modal */}
      <SubscriptionModal
        isOpen={subscriptionModal.isOpen}
        onClose={closeSubscriptionModal}
        plan={subscriptionModal.plan}
        onSuccess={handleSubscriptionSuccess}
      />
    </div>
  );
};

export default Home;
