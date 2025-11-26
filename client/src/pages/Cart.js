import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, CreditCard, Clock, Zap, Truck } from 'lucide-react';
import useCartStore from '../store/cartStore';
import useProductStore from '../store/productStore';
import { getPlaceholderImage } from '../utils/constants';
import { toast } from 'react-hot-toast';

const Cart = () => {
  const { cart, initCart, updateCartItem, removeFromCart } = useCartStore();
  const { products, initProducts } = useProductStore();
  const [loading, setLoading] = useState(false);
  const [deliveryOption, setDeliveryOption] = useState('free');
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadCart = async () => {
      try {
        setLoading(true);
        await initCart();
        // Trigger product initialization when we have no catalog yet
        if (!products || products.length === 0) {
          await initProducts();
        }
        setError(null);
      } catch (err) {
        setError('Failed to load cart');
        toast.error('Failed to load cart');
      } finally {
        setLoading(false);
      }
    };
    loadCart();
  }, [initCart, initProducts, products]);

  const deliveryOptions = [
    { 
      id: 'super-fast', 
      label: 'Express Delivery', 
      description: '2-4 hours', 
      price: 30, 
      icon: Zap 
    },
    { 
      id: 'fast', 
      label: 'Speed Delivery', 
      description: '4-5 hours', 
      price: 20, 
      icon: Truck 
    },
    { 
      id: 'free', 
      label: 'Free Delivery', 
      description: 'Evening of the day', 
      price: 0, 
      icon: Clock 
    }
  ];

  const getProductById = (id, fallbackItem) => {
    try {
      const prod = (products || []).find(p => (p._id || p.id)?.toString() === id?.toString());
      if (prod) {
        return prod;
      }

      if (fallbackItem && fallbackItem.product) {
        return {
          ...(fallbackItem.product || {}),
          _id: fallbackItem.product._id || fallbackItem.productId,
        };
      }

      if (fallbackItem) {
        return {
          _id: fallbackItem.productId,
          name: fallbackItem.name,
          basePrice: fallbackItem.price,
          price: fallbackItem.price,
          images: fallbackItem.image ? [{ url: fallbackItem.image }] : [],
          image: fallbackItem.image,
          category: fallbackItem.category,
          discount: fallbackItem.discount ?? 0,
          unit: fallbackItem.unit || fallbackItem.variant?.weight,
        };
      }

      return null;
    } catch (err) {
      console.error('Error finding product:', err);
      return null;
    }
  };

  const getMaxQuantity = (product) => {
    if (!product) return 1; // unavailable item: limit to 1
    return product?.stock || product?.maxQuantity || 99;
  };

  const updateQuantity = async (productId, newQuantity, variant = null) => {
    if (newQuantity < 1) return;
    
    const product = getProductById(productId);
    const maxQuantity = getMaxQuantity(product);
    
    if (newQuantity > maxQuantity) {
      toast.error(`Maximum quantity available: ${maxQuantity}`);
      return;
    }

    try {
      setLoading(true);
      await updateCartItem(productId, variant, newQuantity);
      toast.success('Quantity updated');
      setError(null);
    } catch (err) {
      setError('Failed to update quantity');
      toast.error('Failed to update quantity');
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (productId, variant) => {
    try {
      setLoading(true);
      await removeFromCart(productId, variant);
      toast.success('Item removed from cart');
      setError(null);
    } catch (err) {
      setError('Failed to remove item');
      toast.error('Failed to remove item');
    } finally {
      setLoading(false);
    }
  };

  const calculateItemUnitPrice = (product, variant) => {
    if (!product) return 0;
    
    try {
      if (variant && product.variants) {
        const productVariant = product.variants.find(v => v.weight === variant.weight);
        if (productVariant) {
          return productVariant.price;
        }
      }
      return product.basePrice || product.price || 0;
    } catch (err) {
      console.error('Error calculating price:', err);
      return 0;
    }
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => {
      const product = getProductById(item.productId, item);
      const unitPrice = calculateItemUnitPrice(product, item.variant);
      return total + (unitPrice * (item.quantity || 1));
    }, 0);
  };

  const getDeliveryFee = () => {
    const selectedOption = deliveryOptions.find(option => option.id === deliveryOption);
    return selectedOption ? selectedOption.price : 0;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const deliveryFee = getDeliveryFee();
    return subtotal + deliveryFee;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link to="/products" className="flex items-center text-green-600 hover:text-green-700 mr-4">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Continue Shopping
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart className="mx-auto text-6xl text-gray-400 mb-6" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">Your cart is empty</h2>
            <p className="text-gray-500 mb-8">Looks like you haven't added anything to your cart yet</p>
            <Link 
              to="/products" 
              className="inline-flex items-center bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Cart Items ({cart.length})
                  </h2>
                </div>
                
                <div className="divide-y divide-gray-200">
                  {cart.map((item) => {
                    const product = getProductById(item.productId, item);
                    const imgSrc = product?.images?.[0]?.url || product?.image || item.image || getPlaceholderImage();
                    const name = product?.name || 'Product unavailable';
                    const category = product?.category || 'Unknown Category';
                    const unitPrice = calculateItemUnitPrice(product, item.variant);
                    const variantLabel = item?.variant?.weight ? ` • ${item.variant.weight}` : '';
                    const maxQuantity = getMaxQuantity(product);
                    const currentQuantity = item.quantity || 1;
                    
                    return (
                      <div
                        key={`${item.productId}-${item.variant?.weight || 'default'}`}
                        className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4"
                      >
                        <div className="flex items-start gap-4 flex-1">
                          <img
                            src={imgSrc || getPlaceholderImage()}
                            alt={`${name} product image`}
                            className="w-20 h-20 object-cover rounded-lg border border-gray-200 flex-shrink-0"
                            onError={(e) => {
                              e.currentTarget.src = getPlaceholderImage();
                              e.currentTarget.onerror = null; // Prevent infinite loop
                            }}
                            loading="lazy"
                          />

                          <div className="flex-1 min-w-0">
                            <h3 className="text-base sm:text-lg font-medium text-gray-900 leading-tight">
                              {name}
                              <span className="text-sm text-gray-500">{variantLabel}</span>
                            </h3>
                            <p className="text-sm text-gray-500 capitalize">{category}</p>
                            <p className="text-lg font-semibold text-green-600 mt-1">
                              ₹{unitPrice.toFixed(2)}
                            </p>
                            {!product && (
                              <p className="text-sm text-red-500 mt-1">Product not available</p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 w-full">
                          {/* Quantity Controls */}
                          <div className="flex items-center justify-between sm:justify-start sm:space-x-3 gap-4 sm:gap-0">
                            <button
                              onClick={() => updateQuantity(item.productId, currentQuantity - 1, item.variant)}
                              className={`p-1 rounded-full border border-gray-300 transition-colors ${
                                currentQuantity <= 1 || loading || !product
                                  ? 'opacity-50 cursor-not-allowed'
                                  : 'hover:bg-gray-50'
                              }`}
                              disabled={currentQuantity <= 1 || loading || !product}
                              aria-label={`Decrease quantity of ${name}`}
                            >
                              <Minus className="w-4 h-4" />
                            </button>

                            <span className="w-12 text-center font-medium" aria-label={`Quantity: ${currentQuantity}`}>
                              {currentQuantity}
                            </span>

                            <button
                              onClick={() => updateQuantity(item.productId, currentQuantity + 1, item.variant)}
                              className={`p-1 rounded-full border border-gray-300 transition-colors ${
                                currentQuantity >= maxQuantity || loading || !product
                                  ? 'opacity-50 cursor-not-allowed'
                                  : 'hover:bg-gray-50'
                              }`}
                              disabled={currentQuantity >= maxQuantity || loading || !product}
                              aria-label={`Increase quantity of ${name}`}
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Item Total */}
                          <div className="text-right flex-1 sm:flex-none">
                            <p className="text-lg font-semibold text-gray-900">
                              ₹{(unitPrice * currentQuantity).toFixed(2)}
                            </p>
                            {currentQuantity >= maxQuantity && (
                              <p className="text-xs text-orange-500">Max quantity</p>
                            )}
                          </div>

                          {/* Remove Button */}
                          <button
                            onClick={() => removeItem(item.productId, item.variant)}
                            className={`p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors ${
                              loading ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            disabled={loading}
                            aria-label={`Remove ${name} from cart`}
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-4">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">Order Summary</h2>
                </div>
                
                <div className="p-6 space-y-6">
                  {/* Error Display */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                      {error}
                    </div>
                  )}

                  {/* Delivery Options */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Delivery Options
                    </label>
                    <div className="space-y-2">
                      {deliveryOptions.map((option) => {
                        const Icon = option.icon;
                        return (
                          <label
                            key={option.id}
                            className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                              deliveryOption === option.id
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="delivery"
                              value={option.id}
                              checked={deliveryOption === option.id}
                              onChange={(e) => setDeliveryOption(e.target.value)}
                              className="sr-only"
                            />
                            <Icon className="w-5 h-5 text-green-600 mr-3" />
                            <div className="flex-1">
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-gray-900">{option.label}</span>
                                <span className="font-semibold text-gray-900">
                                  {option.price === 0 ? 'Free' : `₹${option.price}`}
                                </span>
                              </div>
                              <p className="text-sm text-gray-500">{option.description}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>


                  {/* Price Breakdown */}
                  <div className="space-y-3 pt-4 border-t border-gray-200">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>₹{calculateSubtotal().toFixed(2)}</span>
                    </div>
                    
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery Fee</span>
                      <span className={getDeliveryFee() === 0 ? 'text-green-600' : 'text-gray-900'}>
                        {getDeliveryFee() === 0 ? 'Free' : `₹${getDeliveryFee().toFixed(2)}`}
                      </span>
                    </div>
                    
                    <div className="flex justify-between text-lg font-semibold text-gray-900 pt-3 border-t border-gray-200">
                      <span>Total</span>
                      <span>₹{calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <Link
                    to="/checkout"
                    className={`w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center mt-6 ${
                      loading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                    aria-label="Proceed to checkout"
                    onClick={(e) => {
                      if (loading) {
                        e.preventDefault();
                        return;
                      }
                    }}
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    Proceed to Checkout
                  </Link>

                  {/* Security Badge */}
                  <div className="text-center text-sm text-gray-500 mt-2">
                    <p>🔒 Secure checkout with SSL encryption</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
