import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, X, ArrowLeft, Loader2, Check, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import useCartStore from '../store/cartStore';
import useProductStore from '../store/productStore';
import useWishlistStore from '../store/wishlistStore';
import useComboStore from '../store/comboStore';
import { getPlaceholderImage } from '../utils/constants';
import { getProductId } from '../utils/idHelpers';
import { calculateProductPrice } from '../utils/priceUtils';

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [removingId, setRemovingId] = useState(null);
  const [addingToCart, setAddingToCart] = useState({});
  const [quantities, setQuantities] = useState({});
  const navigate = useNavigate();
  const { addToCart: addToCartStore } = useCartStore();
  const { products, initProducts } = useProductStore();
  const { wishlist, removeFromWishlist: removeFromWishlistStore, initWishlist } = useWishlistStore();
  const { combos, initCombos } = useComboStore();

  useEffect(() => {
    if (!products || products.length === 0) {
      initProducts();
    }
    initCombos();
    initWishlist();
  }, [initProducts, initCombos, initWishlist, products]);

  useEffect(() => {
    // Build wishlist items from products and combos
    if (wishlist.length === 0) {
      setWishlistItems([]);
      return;
    }

    const productIds = new Set(wishlist.filter(id => !String(id).startsWith('combo-')));
    const comboKeys = new Set(wishlist.filter(id => String(id).startsWith('combo-')));

    const productItems = products.filter(p => productIds.has(getProductId(p)));

    const comboItems = (combos || []).filter(c => comboKeys.has(`combo-${c._id || c.id}`)).map(c => ({
      ...c,
      // Normalize fields for UI reuse
      id: `combo-${c._id || c.id}`,
      image: c.image,
      basePrice: c.price,
      category: 'combo',
      isCombo: true,
    }));

    const items = [...productItems, ...comboItems];
    setWishlistItems(items);

    // Initialize quantities
    const initialQuantities = {};
    items.forEach(item => {
      const pid = item.isCombo ? item.id : getProductId(item);
      initialQuantities[pid] = 1;
    });
    setQuantities(initialQuantities);
  }, [products, combos, wishlist]);

  const removeFromWishlist = async (product) => {
    // Handle both direct IDs (from UI) and product objects (from moveToCart)
    const productId = typeof product === 'string' ? product : (product.id || `combo-${product._id}`);
    setRemovingId(productId);
    
    // Animation delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Use wishlist store to remove item
    removeFromWishlistStore(productId);
    setRemovingId(null);
    
    // Also remove from local state to trigger re-render
    setWishlistItems(prevItems => prevItems.filter(item => {
      const itemId = item.id || `combo-${item._id}`;
      return itemId !== productId;
    }));
    
    toast.success('Removed from wishlist', {
      icon: '🗑️',
      style: {
        borderRadius: '10px',
        background: '#333',
        color: '#fff',
      },
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    setQuantities(prev => ({
      ...prev,
      [productId]: newQuantity
    }));
  };

  const addToCart = async (product) => {
    const pid = getProductId(product);
    const quantity = quantities[pid] || 1;
    setAddingToCart(prev => ({ ...prev, [pid]: true }));
    
    try {
      // Add to cart using store
      await addToCartStore({ ...product, quantity });
      
      // Show success feedback
      toast.success(`${quantity} ${quantity > 1 ? 'items' : 'item'} added to cart!`, {
        icon: '🛒',
        style: {
          borderRadius: '10px',
          background: '#10B981',
          color: '#fff',
        },
      });
      
      // Optional: Remove from wishlist after adding to cart
      // removeFromWishlist(product.id);
    } catch (error) {
      toast.error('Failed to add to cart');
    } finally {
      setAddingToCart(prev => ({ ...prev, [pid]: false }));
    }
  };

  const moveToCart = async (product) => {
    try {
      // Support both normal products and combos
      const isCombo = product.isCombo || String(product.id || '').startsWith('combo-');
      const productId = isCombo ? (product.id || `combo-${product._id || product.id}`) : getProductId(product);
      
      // Set loading state
      setAddingToCart(prev => ({ ...prev, [productId]: true }));

      // Prepare product data for cart
      const cartProduct = {
        ...product,
        price: product.basePrice || product.price,
        image: product.images?.[0]?.url || product.image,
        category: isCombo ? 'combo' : product.category,
        quantity: quantities[productId] || 1
      };

      // Add to cart
      const result = await addToCartStore(cartProduct);

      if (result?.success) {
        // Remove from wishlist using the product object to ensure proper ID handling
        await removeFromWishlist(product);
        toast.success(`${product.name} moved to cart!`, {
          icon: '🛒',
          style: {
            borderRadius: '10px',
            background: '#10B981',
            color: '#fff',
          },
        });
      } else {
        throw new Error(result?.error || 'Failed to add to cart');
      }
    } catch (error) {
      console.error('Error moving to cart:', error);
      toast.error(error.message || 'Failed to move to cart');
    } finally {
      const productId = product.id || `combo-${product._id}`;
      setAddingToCart(prev => ({ ...prev, [productId]: false }));
    }
  };

  const clearWishlist = () => {
    if (window.confirm('Are you sure you want to clear your wishlist?')) {
      localStorage.setItem('wishlist', JSON.stringify([]));
      setWishlistItems([]);
      toast.success('Wishlist cleared');
    }
  };

  if (wishlistItems.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gradient-to-b from-green-50 to-white py-16 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-green-100"
          >
            <Heart className="h-12 w-12 text-green-600" fill="currentColor" />
          </motion.div>
          <motion.h2 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-3xl font-extrabold text-gray-900 sm:text-4xl"
          >
            Your wishlist is empty
          </motion.h2>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-3 text-xl text-gray-600"
          >
            Save your favorite items here for later
          </motion.p>
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-8"
          >
            <Link
              to="/products"
              className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 transform hover:scale-105"
            >
              <ShoppingCart className="-ml-1 mr-2 h-5 w-5" />
              Explore Products
            </Link>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="flex items-center">
            <button
              onClick={() => navigate(-1)}
              className="mr-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Your Wishlist</h1>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center text-green-600 hover:text-green-800 font-medium group transition-colors"
          >
            Continue Shopping
            <svg className="ml-2 w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>

        <AnimatePresence>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistItems.map((product) => {
              const productId = getProductId(product);
              return (
              <motion.div
                key={productId}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300 ${
                  removingId === productId ? 'opacity-50' : ''
                }`}
              >
                <div className="relative group">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={product.images?.[0]?.url || product.image || getPlaceholderImage()}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.target.src = getPlaceholderImage();
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                      <span className="text-white text-sm font-medium bg-black/60 px-2 py-1 rounded-full">
                        {product.category}
                      </span>
                    </div>
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">{product.description}</p>

                {/* Price */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                      ₹{calculateProductPrice(product, { priceMultiplier: 1 }).toFixed(2)}
                    </span>
                    {product.unit && (
                      <span className="text-sm text-gray-500 ml-1">/ {product.unit}</span>
                    )}
                  </div>
                  {product.isCombo ? (
                    <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                      Available
                    </span>
                  ) : ((product.isActive && product.stock > 0) || product.inStock) ? (
                    <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                      In Stock
                    </span>
                  ) : (
                    <span className="text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded-full">
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => moveToCart(product)}
                    disabled={!((product.isActive && product.stock > 0) || product.inStock)}
                    className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all transform hover:scale-105 ${
                      (product.isActive && product.stock > 0) || product.inStock
                        ? 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-md hover:shadow-lg'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span className="text-sm">Add to Cart</span>
                  </button>
                  <button
                    onClick={() => removeFromWishlist(productId)}
                    disabled={removingId === productId}
                    className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors flex items-center justify-center"
                    title="Remove from wishlist"
                  >
                    {removingId === productId ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
          );
            })}
        </div>
        </AnimatePresence>

        {/* Continue Shopping */}
        <div className="mt-12 text-center animate-fade-in-up">
          <Link
            to="/products"
            className="inline-block bg-gradient-to-r from-pink-600 to-purple-600 text-white px-8 py-3 rounded-full font-semibold hover:from-pink-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
