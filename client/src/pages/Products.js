//hello man
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Heart, Filter } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useCartStore from '../store/cartStore';
import useWishlistStore from '../store/wishlistStore';
import useProductStore from '../store/productStore';
import api from '../services/api';
import { getUnitOptions } from '../utils/units';
import { getProductId } from '../utils/idHelpers';
import { getFarmerDisplayName } from '../utils/farmerUtils';
import { calculateProductPrice, getDisplayPrice } from '../utils/priceUtils';

const normalizeCategoryValue = (value) => {
  const x = (value || '').toLowerCase().trim();
  if (!x) return '';
  if (['leafy', 'leafy greens', 'leafygreens', 'leafy-greens'].includes(x)) return 'leafy';
  if (['veg', 'vegetable', 'vegetables'].includes(x)) return 'vegetables';
  if (['fruit', 'fruits'].includes(x)) return 'fruits';
  if (['dairy', 'milk', 'milks'].includes(x)) return 'dairy';
  return x;
};

const matchesCategory = (product, selectedCategory) => {
  if (selectedCategory === 'all') return true;
  if (!product || typeof product !== 'object') return false;

  const fieldsToCheck = [];

  if (product.category) fieldsToCheck.push(product.category);
  if (product.subcategory) fieldsToCheck.push(product.subcategory);
  if (product.type) fieldsToCheck.push(product.type);

  if (Array.isArray(product.categories)) {
    fieldsToCheck.push(...product.categories);
  }

  if (Array.isArray(product.tags)) {
    fieldsToCheck.push(...product.tags);
  }

  return fieldsToCheck.some((value) => normalizeCategoryValue(value) === selectedCategory);
};

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlistStore();
  const { products: storeProducts = [], initProducts } = useProductStore();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(() => normalizeCategoryValue(searchParams.get('category') || 'all'));
  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWeights, setSelectedWeights] = useState({});
  
  // Category options
  const CATEGORY_OPTIONS = [
    { value: 'all', label: 'All' },
    { value: 'vegetables', label: 'Vegetables' },
    { value: 'fruits', label: 'Fruits' },
    { value: 'leafy', label: 'Leafy Greens' },
    { value: 'dairy', label: 'Dairy' }
  ];

  // Ensure store products are initialised (no duplicate API calls thanks to store guard)
  useEffect(() => {
    if (!storeProducts || storeProducts.length === 0) {
      initProducts?.();
    }
  }, [initProducts, storeProducts?.length]);

  const getFallbackProducts = useCallback(() => {
    if (!storeProducts || storeProducts.length === 0) return [];
    return storeProducts;
  }, [storeProducts]);

  const applyCategoryFilter = useCallback((productsList) => {
    if (!Array.isArray(productsList)) return [];
    return productsList.filter((prod) => matchesCategory(prod, category));
  }, [category]);



  // ✅ Fetch products from API - show all products
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      // Add search query if present
      if (searchQuery && searchQuery.trim()) {
        params.q = searchQuery.trim();
      }
      // Don't pass limit parameter to fetch all products

      const response = await api.get('/products', { params });

      if (response.data.status === 'success') {
        const productsData = Array.isArray(response.data.data) ? response.data.data : [];
        setAllProducts(productsData);
      } else {
        console.error('Failed to fetch products:', response.data.message);
        const fallbackProducts = getFallbackProducts();
        setAllProducts(fallbackProducts);
      }
    } catch (error) {
      // Handle rate limiting (429) responses
      if (error.response?.status === 429) {
        console.warn('Rate limited, retrying in 5 seconds...');
        toast.error('Too many requests, please wait...');

        // Retry after 5 seconds
        setTimeout(() => {
          fetchProducts();
        }, 5000);
        return;
      }

      // Handle other errors/timeouts with graceful fallback
      console.error('Error fetching products:', error);
      if (error.code === 'ECONNABORTED') {
        toast.error('Request timed out. Showing cached products.');
      } else if (error.response?.data?.message) {
        toast.error(`Failed to load products: ${error.response.data.message}`);
      } else {
        toast.error('Failed to load products');
      }
      const fallbackProducts = getFallbackProducts();
      setAllProducts(fallbackProducts);
    } finally {
      setLoading(false);
    }
  }, [getFallbackProducts, searchQuery]);

  // ✅ Fetch products when filters or search query change
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts, searchQuery]);

  // Re-apply category filter whenever source data or category changes
  useEffect(() => {
    setFilteredProducts(applyCategoryFilter(allProducts));
  }, [allProducts, applyCategoryFilter]);

  // Sync URL with category state
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (category && category !== 'all') {
      params.set('category', category);
    } else {
      params.delete('category');
    }
    setSearchParams(params, { replace: true });
  }, [category, searchParams, setSearchParams]);

  // Sync state from URL on initial load
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlCategory = searchParams.get('category') || 'all';
    
    if (urlSearch !== searchQuery) {
      setSearchQuery(urlSearch);
    }
    const normalizedCategory = normalizeCategoryValue(urlCategory || 'all');
    if (normalizedCategory !== category) {
      setCategory(normalizedCategory);
    }
  }, [searchParams]);

  // ✅ Handle weight change
  const handleWeightChange = (productId, weightOption) => {
    setSelectedWeights((prev) => ({
      ...prev,
      [productId]: weightOption,
    }));
  };

  // ✅ Calculate product price by weight - using standardized utility
  const getProductPrice = (product) => {
    const unitOptions = getUnitOptions(product);
    const defaultOption = unitOptions.find(o => o.priceMultiplier === 1) || unitOptions[0];
    const selectedWeight = selectedWeights[getProductId(product)] || defaultOption;
    const price = calculateProductPrice(product, selectedWeight);
    return price.toFixed(2);
  };

  // ✅ Wishlist toggle
  const handleWishlistToggle = (product) => {
    const productId = getProductId(product);
    if (isInWishlist(productId)) {
      removeFromWishlist(productId);
      toast.success(`${product.name} removed from wishlist`);
    } else {
      addToWishlist(productId);
      toast.success(`${product.name} added to wishlist!`);
    }
  };

  // ✅ Add to cart
  const handleAddToCart = (product) => {
    const productId = getProductId(product);
    const unitOptions = getUnitOptions(product);
    const defaultOption = unitOptions.find(o => o.priceMultiplier === 1) || unitOptions[0];
    const selectedWeight = selectedWeights[productId] || defaultOption;
    const variant = {
      weight: selectedWeight.label,
      priceMultiplier: selectedWeight.priceMultiplier,
      price: Number(getProductPrice(product)),
    };
    const result = addToCart(productId, 1, variant, product);

    if (result.success) {
      toast.success(`${product.name} (${variant.weight}) added to cart!`);
    } else {
      toast.error(result.error || 'Failed to add to cart');
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 overflow-x-hidden">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* 🏷️ Header */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Fresh From Our Farms
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Handpicked, organic, and delivered fresh to your doorstep. 🌾
          </p>
        </div>


        {/* 🛒 Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="bg-white rounded-xl shadow-md overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200"></div>
                <div className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2 w-3/4"></div>
                  <div className="h-6 bg-gray-200 rounded mb-3 w-1/2"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const productId = getProductId(product);
              const unitOptions = getUnitOptions(product);
              const defaultOption = unitOptions.find(o => o.priceMultiplier === 1) || unitOptions[0];
              const selectedWeight = selectedWeights[productId] || defaultOption;

              return (
                <div
                  key={productId}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all hover:scale-105 overflow-hidden cursor-pointer"
                  onClick={() => navigate(`/products/${productId}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/products/${productId}`);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <Link to={`/products/${productId}`} className="block">
                    {/* Image */}
                    <div className="relative h-48 bg-gray-100">
                      <img
                        src={product.images?.[0]?.url || product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => (e.target.src = '/images/default-placeholder.jpg')}
                      />
                      {/* Wishlist */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleWishlistToggle(product);
                        }}
                        className={`absolute top-3 right-3 p-2 rounded-full transition-all ${
                          isInWishlist(productId) ? 'bg-red-500 text-white' : 'bg-white text-gray-500 hover:text-red-500'
                        }`}
                      >
                        <Heart
                          className={`w-5 h-5 ${
                            isInWishlist(productId) ? 'fill-current' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </Link>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1 truncate">
                      {product.name}
                    </h3>

                    {/* Price */}
                    <div className="flex justify-between items-center mb-3">
                      <p className="text-xl font-bold text-green-600">
                        ₹{getProductPrice(product)}
                      </p>
                      <span className="text-sm text-gray-500">
                        / {selectedWeight.label}
                      </span>
                    </div>

                    {/* Unit selection */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {unitOptions.map((w) => (
                        <button
                          key={w.label}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleWeightChange(productId, w);
                          }}
                          className={`px-3 py-1 text-xs font-medium rounded-lg border-2 transition-all ${
                            selectedWeight.label === w.label
                              ? 'border-green-600 bg-green-50 text-green-700'
                              : 'border-gray-200 hover:border-green-300 hover:bg-green-50 text-gray-600'
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>

                    {/* Add to Cart */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleAddToCart(product);
                      }}
                      className="w-full flex items-center justify-center bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition-colors"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            No products found.
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
//