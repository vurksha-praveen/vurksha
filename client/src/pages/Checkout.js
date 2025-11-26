import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Truck, MapPin, Phone, Mail, User, Calendar, Lock, Clock, Gift } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';
import { getPlaceholderImage } from '../utils/constants';
import useOrderStore from '../store/orderStore';
import useProductStore from '../store/productStore';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, initCart, clearCart } = useCartStore();
  const { createOrder } = useOrderStore();
  const { user } = useAuthStore();
  const { products, initProducts } = useProductStore();
  
  const [selectedDelivery, setSelectedDelivery] = useState('standard');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: 'Madanapalle',
    state: 'Andhra Pradesh',
    pincode: '517325',
    paymentMethod: 'cod'
  });

  useEffect(() => {
    const init = async () => {
      await initCart();
      if (!products || products.length === 0) {
        await initProducts();
      }
    };
    init();
  }, [initCart, initProducts]);

  // Get product details for cart items
  const getCartItemsWithDetails = () => {
    return cart.map(item => {
      const product = (products || []).find(p => (p._id || p.id)?.toString() === (item.productId?.toString())) || null;
      const basePrice = (product?.basePrice ?? product?.price ?? item.price ?? 0);
      const multiplier = item.variant?.priceMultiplier ?? 1;
      const unitPrice = Math.max(0, basePrice * multiplier);

      return {
        ...item,
        product,
        name: product?.name ?? item.name ?? 'Product',
        unitPrice,
        totalPrice: unitPrice * (item.quantity || 1),
        weight: item.variant?.weight || product?.unit || '1 kg',
        image: product?.images?.[0]?.url || product?.image || item.image || getPlaceholderImage(),
      };
    });
  };

  const cartItemsWithDetails = getCartItemsWithDetails();

  const deliveryOptions = [
    {
      id: 'express',
      name: 'Express Delivery',
      time: '2-3 hours',
      price: 30,
      icon: <Truck className="w-5 h-5" />,
      description: 'Get your order delivered within 2-3 hours'
    },
    {
      id: 'speed',
      name: 'Speed Delivery', 
      time: '5-6 hours',
      price: 20,
      icon: <Clock className="w-5 h-5" />,
      description: 'Same day delivery within 5-6 hours'
    },
    {
      id: 'standard',
      name: 'Free Delivery',
      time: 'End of day',
      price: 0,
      icon: <Gift className="w-5 h-5" />,
      description: 'Free delivery by end of the day'
    }
  ];

  const subtotal = cartItemsWithDetails.reduce((total, item) => total + item.totalPrice, 0);
  const deliveryCharge = deliveryOptions.find(option => option.id === selectedDelivery)?.price || 0;
  const total = subtotal + deliveryCharge;

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (cartItemsWithDetails.length === 0) {
      toast.error('Your cart is empty!');
      return;
    }

    if (!formData.name || !formData.email || !formData.phone || !formData.address || !formData.state) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('🛒 Cart items before normalization:', cartItemsWithDetails);
      
      const normalizedItems = cartItemsWithDetails.map(item => {
        const isCombo = item.productId?.startsWith('combo-');
        const itemId = isCombo ? item.productId.replace('combo-', '') : (item.product?._id || item.productId);
        
        // Calculate unit price based on variant
        let unitPrice;
        if (item.variant?.price) {
          // If variant has explicit price, use that
          unitPrice = item.variant.price;
        } else if (item.variant?.priceMultiplier && item.product?.basePrice) {
          // Otherwise calculate from multiplier
          unitPrice = item.product.basePrice * item.variant.priceMultiplier;
        } else {
          // Fallback to item's price or product's price
          unitPrice = item.unitPrice || item.price || item.product?.price || 0;
        }
        
        const quantity = Number(item.quantity) || 1;
        const totalPrice = unitPrice * quantity;

        return {
          type: isCombo ? 'combo' : 'product',
          [isCombo ? 'combo' : 'product']: itemId,
          name: item.name || item.product?.name,
          quantity,
          variant: item.variant?.label || item.variant?.weight || (typeof item.variant === 'string' ? item.variant : null),
          weight: item.variant?.weight || item.weight || null, // Explicitly include weight
          unitPrice: unitPrice,  // Price per unit
          price: unitPrice,      // For backward compatibility
          total: totalPrice,
          totalPrice: totalPrice,
          finalPrice: totalPrice, // Add finalPrice for consistency
          image: item.image || item.product?.images?.[0]?.url
        };
      });

      // Check for missing product/combo references
      if (normalizedItems.some(item => {
        const itemId = item.type === 'combo' ? item.combo : item.product;
        return !itemId;
      })) {
        console.error('Missing item references:', normalizedItems);
        throw new Error('One or more items are missing product/combo references. Please refresh and try again.');
      }

      const orderNumber = `VRK${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;

      const orderPayload = {
        orderNumber,
        items: normalizedItems,
        shippingAddress: {
          label: 'Home',
          street: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
          phone: formData.phone
        },
        paymentMethod: formData.paymentMethod,
        deliveryOption: selectedDelivery,
        subtotal,
        deliveryCharge,
        total
      };

      console.log('🧾 Order payload being sent:', orderPayload);

      const result = await createOrder(orderPayload);
      
      if (result.success) {
        // Clear cart after successful order
        clearCart();
        toast.success('Order placed successfully!');
        navigate(`/order-success/${result.order._id || result.order.orderNumber}`);
      } else {
        toast.error(result.error || 'Failed to place order');
      }
    } catch (error) {
      toast.error(error?.message || 'Failed to place order');
      console.error('Order submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Redirect if cart is empty
  if (cartItemsWithDetails.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4 text-gray-900">Your cart is empty</h1>
        <p className="text-gray-600 mb-8">Add some items to your cart before checkout</p>
        <button
          onClick={() => navigate('/products')}
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-900">🛒 Checkout</h1>
      
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Column - Forms */}
        <div className="space-y-6">
          {/* Delivery Address */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-green-600" />
              Delivery Address
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <User className="w-4 h-4 inline mr-1" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Phone className="w-4 h-4 inline mr-1" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Delivery Options */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Truck className="w-5 h-5 mr-2 text-green-600" />
              🚚 Delivery Options
            </h2>
            <div className="space-y-3">
              {deliveryOptions.map((option) => (
                <div
                  key={option.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedDelivery === option.id
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                  onClick={() => setSelectedDelivery(option.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-full ${
                        selectedDelivery === option.id ? 'bg-green-500 text-white' : 'bg-gray-100'
                      }`}>
                        {option.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold">{option.name}</h3>
                        <p className="text-sm text-gray-600">{option.description}</p>
                        <p className="text-sm font-medium text-green-600">{option.time}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">
                        {option.price === 0 ? 'FREE' : `₹${option.price}`}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <CreditCard className="w-5 h-5 mr-2 text-green-600" />
              💳 Payment Method
            </h2>
            <div className="space-y-3">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={formData.paymentMethod === 'cod'}
                  onChange={handleInputChange}
                  className="text-green-600"
                />
                <span>💰 Cash on Delivery</span>
              </label>
              <label className="flex items-center space-x-3 cursor-not-allowed opacity-50">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="upi"
                  checked={false}
                  disabled
                  className="text-gray-400"
                />
                <span>📱 UPI Payment (Coming Soon)</span>
              </label>
              <label className="flex items-center space-x-3 cursor-not-allowed opacity-50">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={false}
                  disabled
                  className="text-gray-400"
                />
                <span>💳 Credit/Debit Card (Coming Soon)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:sticky lg:top-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">📋 Order Summary</h2>
            
            {/* Cart Items */}
            <div className="space-y-3 mb-4">
              {cartItemsWithDetails.map((item) => (
                <div key={`${item.productId}-${item.variant?.weight || 'default'}`} className="flex items-center space-x-3 py-2 border-b">
                  <img
                    src={item.image || getPlaceholderImage()}
                    alt={item.name}
                    className="w-12 h-12 object-cover rounded-lg"
                    onError={(e) => { e.currentTarget.src = getPlaceholderImage(); }}
                  />
                  <div className="flex-1">
                    <h3 className="font-medium">{item.name}</h3>
                    <p className="text-sm text-gray-600">{item.weight} × {item.quantity}</p>
                  </div>
                  <p className="font-semibold">₹{Number(item.totalPrice ?? 0).toFixed(2)}</p>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 border-t pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charges</span>
                <span className={deliveryCharge === 0 ? 'text-green-600 font-semibold' : ''}>
                  {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Place Order Button */}
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`w-full font-semibold py-3 px-6 rounded-lg transition-all duration-200 mt-6 transform hover:scale-105 ${
                isSubmitting 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800'
              }`}
            >
              {isSubmitting ? '⏳ Processing...' : `🛍️ Place Order - ₹${total.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
