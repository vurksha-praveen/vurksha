import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Heart, User, Menu, X, Leaf, Apple, Milk, Gift, Tag, ChevronDown, LogOut, LayoutDashboard, Mic, MicOff } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useCartStore from '../../store/cartStore';
import api from '../../services/api';
import {
  HighlightedText,
  formatPrice,
  getRealProductPrice,
  fuzzySearch,
  rankSearchResults,
  getTypoSuggestions
} from '../../utils/searchUtils';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const userDropdownRef = useRef(null);
  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { getCartCount, initCart } = useCartStore();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [spellCorrection, setSpellCorrection] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const debounceTimerRef = useRef(null);

  // Categories for navigation
  const categories = [
    { name: 'All', path: '/products', icon: Menu, color: 'text-gray-600' },
    { name: 'Vegetables', path: '/products?category=vegetables', icon: Leaf, color: 'text-green-600' },
    { name: 'Fruits', path: '/products?category=fruits', icon: Apple, color: 'text-red-500' },
    { name: 'Leafy Greens', path: '/products?category=leafy', icon: Leaf, color: 'text-emerald-500' },
    { name: 'Dairy', path: '/products?category=dairy', icon: Milk, color: 'text-blue-500' },
    { name: 'Combos', path: '/combos', icon: Gift, color: 'text-purple-500' },
    { name: 'Offers', path: '/offers', icon: Tag, color: 'text-orange-500' }
  ];

  // Initialize cart
  useEffect(() => {
    initCart();
  }, [initCart]);

  // Load wishlist count
  useEffect(() => {
    const wishlist = localStorage.getItem('wishlist');
    if (wishlist) {
      const wishlistIds = JSON.parse(wishlist);
      setWishlistCount(wishlistIds.length);
    }
  }, []);

  // Initialize voice recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onstart = () => {
        setIsListening(true);
      };

      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        // Navigate to search results after a short delay to allow state update
        setTimeout(() => {
          navigate(`/products?search=${encodeURIComponent(transcript.trim())}`);
        }, 100);
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }
  }, []);

  // Load all products for fuzzy matching and spell correction
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await api.get('/products?limit=1000');
        if (response.data.status === 'success') {
          setAllProducts(response.data.data || []);
        }
      } catch (error) {
        console.error('Error loading products:', error);
      }
    };
    loadProducts();
  }, []);

  // Perform live search with fuzzy matching
  const performLiveSearch = React.useCallback(async (query) => {
    setIsSearching(true);
    try {
      // Fetch from API
      const response = await api.get(`/products/autocomplete?q=${encodeURIComponent(query)}&limit=20`);
      
      let products = [];
      if (response.data.status === 'success') {
        products = response.data.data?.products || [];
      }

      // Apply fuzzy matching for better results
      if (allProducts.length > 0) {
        const fuzzyResults = fuzzySearch(allProducts, query, {
          keys: [
            { name: 'name', weight: 0.5 },
            { name: 'category', weight: 0.3 },
            { name: 'tags', weight: 0.15 },
            { name: 'description', weight: 0.05 }
          ],
          threshold: 0.4,
          minMatchCharLength: 2
        });

        // Merge API results with fuzzy results
        const rankedResults = rankSearchResults(fuzzyResults, query);
        const fuzzyProducts = rankedResults.slice(0, 10).map(result => {
          const item = result.item || {};
          const computedPrice = getRealProductPrice(item);
          return {
            ...item,
            id: item.id || item._id,
            price: computedPrice || item.basePrice || item.price || 0,
            image: item.images?.[0]?.url || item.image || '/images/default-placeholder.jpg',
            matchScore: result.score
          };
        });

        // Combine and deduplicate
        const productMap = new Map();
        [...products, ...fuzzyProducts].forEach(product => {
          const id = product.id || product._id;
          if (!productMap.has(id)) {
            productMap.set(id, product);
          }
        });
        products = Array.from(productMap.values()).slice(0, 10);
      }

      // Spell correction / Did You Mean?
      if (products.length === 0 && query.length >= 3) {
        const productNames = allProducts.map(p => p.name);
        const corrections = getTypoSuggestions(query, productNames, 2);
        if (corrections.length > 0) {
          setSpellCorrection(corrections[0]);
        } else {
          setSpellCorrection(null);
        }
      } else {
        setSpellCorrection(null);
      }

      setSuggestions(products);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Search error:', error);
      setSuggestions([]);
      setSpellCorrection(null);
    } finally {
      setIsSearching(false);
    }
  }, [allProducts]);

  // Live search with debouncing
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (searchQuery.trim().length >= 2) {
      debounceTimerRef.current = setTimeout(() => {
        performLiveSearch(searchQuery.trim());
      }, 300); // 300ms debounce
    } else {
      setSuggestions([]);
      setSpellCorrection(null);
      setShowSuggestions(false);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery, performLiveSearch]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Handle search submit
  const handleSearch = (query = searchQuery) => {
    if (query.trim()) {
      navigate(`/products?search=${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
      setSearchQuery('');
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (product) => {
    const productId = product.id || product._id;
    navigate(`/products/${productId}`);
    setShowSuggestions(false);
    setSearchQuery('');
  };

  // Handle spell correction click
  const handleSpellCorrection = () => {
    if (spellCorrection) {
      setSearchQuery(spellCorrection);
      handleSearch(spellCorrection);
    }
  };

  // Toggle voice search
  const toggleVoiceSearch = () => {
    if (!recognition) {
      alert('Voice search is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setShowUserDropdown(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target) &&
          mobileSearchRef.current && !mobileSearchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-lg">
      {/* Top Header - Logo and Icons */}
      <div className="bg-gradient-to-r from-green-600 via-green-700 to-emerald-700 shadow-lg h-14 sm:h-16 lg:h-20">
        <div className="max-w-screen-xl mx-auto px-3 sm:px-6 lg:px-10 h-full">
          <div className="flex items-center justify-between gap-2 sm:gap-4 h-full w-full">
            {/* Logo */}
            <Link to="/" className="flex items-center flex-shrink-0 group">
              <img 
                src="/images/logo.jpg" 
                alt="Vurksha - For Benefits Not For Profits" 
                className="h-8 sm:h-10 lg:h-12 w-auto group-hover:scale-105 transition-transform duration-200"
                onError={(e) => {
                  e.target.style.display = 'none';
                  const fallback = e.target.parentElement.querySelector('.logo-fallback');
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <span className="ml-2 text-white text-lg xs:text-xl sm:text-2xl md:text-3xl font-bold font-serif">VURKSHA</span>
              <div className="logo-fallback hidden items-center">
                <div className="flex items-center justify-center w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full group-hover:bg-white/30 transition-all duration-200 border-2 border-white/30">
                  <Leaf className="h-6 w-6 text-white mr-1" />
                </div>
                <span className="ml-2 text-white text-lg xs:text-xl sm:text-2xl md:text-3xl font-bold font-serif">VURKSHA</span>
              </div>
            </Link>

            {/* Search Bar - Responsive */}
            <div
              className="hidden sm:flex flex-1 min-w-[200px] max-w-[600px] mx-2 sm:mx-4 relative z-10"
              ref={searchRef}
            >
              <div className="relative w-full">
                <div className="relative group">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={() => {
                      if (searchQuery.length >= 2) {
                        setShowSuggestions(true);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSearch();
                      } else if (e.key === 'Escape') {
                        setShowSuggestions(false);
                        setSearchQuery('');
                      }
                    }}
                    placeholder="Search products, categories..."
                    className="header-search-input w-full px-5 py-2.5 pl-12 pr-24 rounded-full border-2 border-white/40 bg-white backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-white/70 focus:border-white/70 focus:bg-white text-gray-900 placeholder-gray-500 shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out text-sm sm:text-base font-normal"
                    style={{ display: 'block', visibility: 'visible', opacity: 1 }}
                  />
                  
                  {/* Search Icon - Better Placement */}
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                    <Search className={`h-5 w-5 transition-colors duration-200 ${
                      searchQuery ? 'text-green-600' : 'text-gray-400'
                    }`} />
                  </div>
                  
                  {/* Action Buttons Container */}
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                    {/* Voice Search Button */}
                    <button
                      onClick={toggleVoiceSearch}
                      className={`p-2 rounded-full transition-all duration-200 ${
                        isListening 
                          ? 'bg-red-500 text-white animate-pulse shadow-lg scale-110' 
                          : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                      }`}
                      title="Voice search"
                      aria-label="Voice search"
                    >
                      {isListening ? (
                        <MicOff className="h-4 w-4" />
                      ) : (
                        <Mic className="h-4 w-4" />
                      )}
                    </button>

                    {/* Clear Button - Enhanced */}
                    {searchQuery && (
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setShowSuggestions(false);
                        }}
                        className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all duration-200 group/clear"
                        title="Clear search"
                        aria-label="Clear search"
                      >
                        <X className="h-4 w-4 group-hover/clear:scale-110 transition-transform duration-200" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Search Suggestions Dropdown - Enhanced UI */}
                {showSuggestions && (suggestions.length > 0 || spellCorrection || isSearching) && (
                  <div className="absolute top-full mt-3 w-full bg-white rounded-xl shadow-2xl border border-gray-100 max-h-96 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Loading State */}
                    {isSearching && (
                      <div className="p-6 text-center">
                        <div className="inline-flex items-center gap-3">
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-green-600 border-t-transparent"></div>
                          <p className="text-sm text-gray-600 font-medium">Searching...</p>
                        </div>
                      </div>
                    )}

                    {/* Spell Correction / Did You Mean? */}
                    {!isSearching && spellCorrection && (
                      <div className="p-4 border-b border-yellow-100 bg-gradient-to-r from-yellow-50 to-amber-50">
                        <p className="text-xs font-semibold text-gray-700 mb-2.5 uppercase tracking-wide">Did you mean?</p>
                        <button
                          onClick={handleSpellCorrection}
                          className="w-full text-left px-4 py-2.5 bg-white hover:bg-yellow-50 border border-yellow-200 text-yellow-900 rounded-lg text-sm font-medium transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
                        >
                          <span className="flex items-center gap-2">
                            <Search className="h-4 w-4 text-yellow-600" />
                            {spellCorrection}
                          </span>
                        </button>
                      </div>
                    )}

                    {/* Product Suggestions */}
                    {!isSearching && suggestions.length > 0 && (
                      <div className="py-2">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Products</h4>
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                          {suggestions.map((product, index) => (
                            <button
                              key={product.id || product._id}
                              onClick={() => handleSuggestionClick(product)}
                              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-green-50 transition-all duration-200 border-b border-gray-50 last:border-b-0 group"
                            >
                              <div className="relative flex-shrink-0">
                                <img
                                  src={product.image || '/images/default-placeholder.jpg'}
                                  alt={product.name}
                                  className="w-14 h-14 object-cover rounded-lg border border-gray-200 group-hover:border-green-300 transition-colors duration-200"
                                  onError={(e) => {
                                    e.target.src = '/images/default-placeholder.jpg';
                                  }}
                                />
                              </div>
                              <div className="flex-1 text-left min-w-0">
                                <p className="font-medium text-gray-900 group-hover:text-green-700 transition-colors duration-200 truncate">
                                  <HighlightedText text={product.name} searchTerm={searchQuery} />
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5 capitalize">{product.category}</p>
                              </div>
                              <div className="flex-shrink-0">
                                <p className="text-green-600 font-bold text-sm whitespace-nowrap">
                                  {formatPrice(product.price)}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* No Results */}
                    {!isSearching && suggestions.length === 0 && !spellCorrection && searchQuery.length >= 2 && (
                      <div className="p-8 text-center">
                        <div className="inline-flex flex-col items-center gap-2">
                          <Search className="h-8 w-8 text-gray-300" />
                          <p className="text-sm font-medium text-gray-600">
                            No results for <span className="text-gray-900">"{searchQuery}"</span>
                          </p>
                          <p className="text-xs text-gray-500 mt-1">Try different keywords or check spelling</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Action Icons */}
            <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
              {/* Wishlist */}
              <Link to="/wishlist" className="relative p-2 sm:p-2 lg:p-3 text-white/90 hover:text-white hover:bg-white/20 rounded-full transition-all duration-200 group flex items-center justify-center">
                <Heart className="w-5 h-5 sm:w-6 sm:h-6" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full h-5 w-5 sm:h-4 sm:w-4 flex items-center justify-center text-[10px] sm:text-[10px] font-bold border-2 border-white shadow-lg">
                    {wishlistCount}
                  </span>
                )}
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap hidden sm:block">
                  Wishlist
                </div>
              </Link>

              {/* Cart */}
              <Link to="/cart" className="relative p-2 sm:p-2 lg:p-3 text-white/90 hover:text-white hover:bg-white/20 rounded-full transition-all duration-200 group flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
                {getCartCount() > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full h-5 w-5 sm:h-4 sm:w-4 flex items-center justify-center text-[10px] sm:text-[10px] font-bold border-2 border-white shadow-lg">
                    {getCartCount()}
                  </span>
                )}
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap hidden sm:block">
                  Cart
                </div>
              </Link>

              {/* Profile / Login */}
              {isAuthenticated ? (
                <div className="relative" ref={userDropdownRef}>
                  <button
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="flex items-center space-x-2 p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all duration-200"
                  >
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4" />
                    </div>
                    <span className="text-sm hidden lg:block max-w-20 truncate">{user?.name || 'User'}</span>
                    <ChevronDown className={`h-4 w-4 hidden lg:block transition-transform duration-200 ${showUserDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  {/* User Dropdown */}
                  {showUserDropdown && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setShowUserDropdown(false)}
                      >
                        <User className="h-4 w-4" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        to="/orders"
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setShowUserDropdown(false)}
                      >
                        <ShoppingCart className="h-4 w-4" />
                        <span>My Orders</span>
                      </Link>
                      <Link
                        to="/wishlist"
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setShowUserDropdown(false)}
                      >
                        <Heart className="h-4 w-4" />
                        <span>Wishlist</span>
                      </Link>
                      
                      {/* Admin Panel Link */}
                      {user?.role === 'admin' && (
                        <Link
                          to="/admin"
                          className="flex items-center space-x-2 px-4 py-2 text-sm text-purple-700 hover:bg-purple-50 transition-colors"
                          onClick={() => setShowUserDropdown(false)}
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          <span>Admin Panel</span>
                        </Link>
                      )}
                      <hr className="my-2" />
                      <button
                        onClick={() => {
                          logout();
                          setShowUserDropdown(false);
                        }}
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full transition-all duration-200">
                  <User className="h-4 w-4 text-white" />
                  <span className="text-white text-sm hidden md:block">Sign In</span>
                </Link>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all duration-200 flex items-center justify-center"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar - Enhanced */}
      <div className="sm:hidden bg-gradient-to-r from-green-600 via-green-700 to-emerald-700 border-t border-white/10 py-3">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="relative" ref={mobileSearchRef}>
            <div className="relative group">
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => {
                  if (searchQuery.length >= 2) {
                    setShowSuggestions(true);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch();
                  } else if (e.key === 'Escape') {
                    setShowSuggestions(false);
                    setSearchQuery('');
                  }
                }}
                placeholder="Search products, categories..."
                className="header-search-input w-full px-5 py-3 pl-12 pr-24 rounded-full border-2 border-white/30 bg-white/98 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 focus:bg-white text-gray-900 placeholder-gray-400 shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out text-sm font-normal"
              />
              
              {/* Search Icon */}
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <Search className={`h-5 w-5 transition-colors duration-200 ${
                  searchQuery ? 'text-green-600' : 'text-gray-400'
                }`} />
              </div>
              
              {/* Action Buttons Container */}
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1.5">
                {/* Voice Search Button */}
                <button
                  onClick={toggleVoiceSearch}
                  className={`p-2 rounded-full transition-all duration-200 ${
                    isListening 
                      ? 'bg-red-500 text-white animate-pulse shadow-lg scale-110' 
                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                  }`}
                  title="Voice search"
                  aria-label="Voice search"
                >
                  {isListening ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </button>

                {/* Clear Button */}
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setShowSuggestions(false);
                    }}
                    className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all duration-200 group/clear"
                    title="Clear search"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4 group-hover/clear:scale-110 transition-transform duration-200" />
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Search Suggestions Dropdown - Enhanced */}
            {showSuggestions && (suggestions.length > 0 || spellCorrection || isSearching) && (
              <div className="absolute top-full mt-3 left-0 right-0 bg-white rounded-xl shadow-2xl border border-gray-100 max-h-80 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                {/* Loading State */}
                {isSearching && (
                  <div className="p-6 text-center">
                    <div className="inline-flex items-center gap-3">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-green-600 border-t-transparent"></div>
                      <p className="text-sm text-gray-600 font-medium">Searching...</p>
                    </div>
                  </div>
                )}

                {/* Spell Correction / Did You Mean? */}
                {!isSearching && spellCorrection && (
                  <div className="p-4 border-b border-yellow-100 bg-gradient-to-r from-yellow-50 to-amber-50">
                    <p className="text-xs font-semibold text-gray-700 mb-2.5 uppercase tracking-wide">Did you mean?</p>
                    <button
                      onClick={handleSpellCorrection}
                      className="w-full text-left px-4 py-2.5 bg-white hover:bg-yellow-50 border border-yellow-200 text-yellow-900 rounded-lg text-sm font-medium transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
                    >
                      <span className="flex items-center gap-2">
                        <Search className="h-4 w-4 text-yellow-600" />
                        {spellCorrection}
                      </span>
                    </button>
                  </div>
                )}

                {/* Product Suggestions */}
                {!isSearching && suggestions.length > 0 && (
                  <div className="py-2">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Products</h4>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {suggestions.map((product) => (
                        <button
                          key={product.id || product._id}
                          onClick={() => handleSuggestionClick(product)}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-green-50 transition-all duration-200 border-b border-gray-50 last:border-b-0 group"
                        >
                          <div className="relative flex-shrink-0">
                            <img
                              src={product.image || '/images/default-placeholder.jpg'}
                              alt={product.name}
                              className="w-14 h-14 object-cover rounded-lg border border-gray-200 group-hover:border-green-300 transition-colors duration-200"
                              onError={(e) => {
                                e.target.src = '/images/default-placeholder.jpg';
                              }}
                            />
                          </div>
                          <div className="flex-1 text-left min-w-0">
                            <p className="font-medium text-gray-900 group-hover:text-green-700 transition-colors duration-200 truncate">
                              <HighlightedText text={product.name} searchTerm={searchQuery} />
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5 capitalize">{product.category}</p>
                          </div>
                          <div className="flex-shrink-0">
                            <p className="text-green-600 font-bold text-sm whitespace-nowrap">
                              {formatPrice(product.price)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* No Results */}
                {!isSearching && suggestions.length === 0 && !spellCorrection && searchQuery.length >= 2 && (
                  <div className="p-8 text-center">
                    <div className="inline-flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 text-gray-300" />
                      <p className="text-sm font-medium text-gray-600">
                        No results for <span className="text-gray-900">"{searchQuery}"</span>
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Try different keywords or check spelling</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 shadow-sm h-12 sm:h-14 lg:h-16">
        <div className="max-w-screen-xl mx-auto px-3 sm:px-6 lg:px-10 h-full">
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center justify-center space-x-1 h-full">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <Link
                  key={category.name}
                  to={category.path}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-lg font-medium transition-all duration-200 group"
                >
                  <IconComponent className={`w-5 h-5 sm:w-6 sm:h-6 ${category.color} group-hover:scale-110 transition-transform duration-200`} />
                  <span className="group-hover:text-gray-900 text-sm sm:text-base lg:text-lg">{category.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-1 bg-gray-50 rounded-lg mx-4 mb-4">
              {categories.map((category) => {
                const IconComponent = category.icon;
                return (
                  <Link
                    key={category.name}
                    to={category.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-white hover:text-gray-900 rounded-lg transition-all duration-200 mx-2"
                  >
                    <IconComponent className={`h-5 w-5 ${category.color}`} />
                    <span className="font-medium">{category.name}</span>
                  </Link>
                );
              })}
              
              {/* Mobile User Menu */}
              <hr className="my-2 mx-2" />
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-white hover:text-gray-900 rounded-lg transition-all duration-200 mx-2"
              >
                <Heart className="h-5 w-5 text-red-500" />
                <span className="font-medium">My Wishlist</span>
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-white hover:text-gray-900 rounded-lg transition-all duration-200 mx-2"
              >
                <ShoppingCart className="h-5 w-5 text-green-600" />
                <span className="font-medium">My Cart</span>
              </Link>
              {isAuthenticated && (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-white hover:text-gray-900 rounded-lg transition-all duration-200 mx-2"
                  >
                    <User className="h-5 w-5 text-gray-600" />
                    <span className="font-medium">My Profile</span>
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-white hover:text-gray-900 rounded-lg transition-all duration-200 mx-2"
                  >
                    <ShoppingCart className="h-5 w-5 text-gray-600" />
                    <span className="font-medium">My Orders</span>
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 mx-2 w-full text-left"
                  >
                    <LogOut className="h-5 w-5" />
                    <span className="font-medium">Sign Out</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
