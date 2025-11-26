import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { 
  CheckCircle, 
  Package, 
  Truck, 
  Calendar, 
  MapPin, 
  CreditCard, 
  Download, 
  ShoppingBag,
  Home,
  RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

// --- Utility Functions (Keep these as they are) ---

const formatPrice = (value, defaultValue = '0.00') => {
  const num = Number(value);
  if (isNaN(num) || num === null || num === undefined) return defaultValue;
  return num.toFixed(2);
};

const pickNumber = (values, fallback = 0) => {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const num = Number(value);
    if (Number.isFinite(num)) {
      return num;
    }
  }
  return fallback;
};

const getItemUnitPrice = (item) => {
  if (!item) return 0;
  return pickNumber([
    item.unitPrice,
    item.finalPrice,
    item.price,
    item.variant?.price,
    item.product?.price,
    item.amount,
    0
  ]);
};

const calculateItemTotal = (item) => {
  if (!item) return 0;
  const directTotal = pickNumber([item.finalPrice, item.total, item.totalPrice], null);
  if (directTotal !== null) return directTotal;
  const unitPrice = getItemUnitPrice(item);
  const quantity = pickNumber([item.quantity, item.qty], 1);
  return unitPrice * quantity;
};

const getItemWeightLabel = (item) => {
  if (!item) return '—';
  if (typeof item.variant === 'string') return item.variant;
  if (item.variant?.weight) return item.variant.weight;
  if (item.variant?.label) return item.variant.label;
  if (item.weight) return item.weight;
  if (item.product?.unit) return item.product.unit;
  return '—';
};

const formatDate = (value, options = { day: 'numeric', month: 'long', year: 'numeric' }) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return date.toLocaleDateString('en-IN', options);
  } catch (err) {
    return date.toLocaleDateString('en-IN');
  }
};

// --- Main Component ---

const OrderSuccess = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrderDetails = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/orders/${orderId}`);
      if (response.data?.status === 'success') {
        setOrderDetails(response.data.data);
      } else {
        throw new Error('Order not found');
      }
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError('Failed to load order details. Please check the order ID and try again.');
      toast.error('Failed to load order details.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderDetails();
  }, [fetchOrderDetails]);

  // --- Render States ---

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-10 h-10 text-green-600 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800">Loading Order Details...</h2>
        </div>
      </div>
    );
  }

  if (error || !orderDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md p-8">
          <Package className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Not Found</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-x-4">
            <button
              onClick={() => navigate('/orders')}
              className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
            >
              My Orders
            </button>
            <button
              onClick={fetchOrderDetails}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Data Preparation ---

  const items = Array.isArray(orderDetails.items) ? orderDetails.items : [];
  const subtotal = items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
  const delivery = pickNumber([orderDetails.deliveryCharge, orderDetails.shippingFee], 0);
  const total = pickNumber([orderDetails.total, orderDetails.grandTotal], subtotal + delivery);

  // --- Main Render ---

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-10">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">Order Placed!</h1>
          <p className="mt-2 text-lg text-gray-600">Thank you for your purchase. Your fresh produce is on its way!</p>
        </div>

        {/* Main Order Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
          {/* Card Header */}
          <div className="p-6 bg-gray-50 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Order #{orderDetails.orderNumber}
                </h2>
                <p className="text-sm text-gray-500 mt-1 flex items-center">
                  <Calendar className="w-4 h-4 mr-1.5" />
                  Placed on {formatDate(orderDetails.createdAt)}
                </p>
              </div>
              <div className="mt-3 sm:mt-0">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  <CheckCircle className="w-4 h-4 mr-1.5" />
                  {orderDetails.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <ShoppingBag className="w-5 h-5 mr-2 text-green-600" />
              Items Ordered
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500">
                  <tr className="border-b border-gray-200">
                    <th className="py-2 font-medium">Product</th>
                    <th className="py-2 font-medium text-center">Quantity</th>
                    <th className="py-2 font-medium text-right">Unit Weight</th>
                    <th className="py-2 font-medium text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-4">
                        <div className="flex items-center">
                          <img
                            src={item.image || '/images/default-placeholder.jpg'}
                            alt={item.name}
                            className="w-14 h-14 object-cover rounded-lg mr-4"
                            onError={(e) => { e.currentTarget.src = '/images/default-placeholder.jpg'; }}
                          />
                          <div>
                            <p className="font-semibold text-gray-800">{item.name}</p>
                            {item.variant && (
                              <p className="text-xs text-gray-500 capitalize">{item.variant}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-center text-gray-600">{item.quantity}</td>
                      <td className="py-4 text-right text-gray-600">{getItemWeightLabel(item)}</td>
                      <td className="py-4 text-right font-semibold text-gray-800">₹{formatPrice(calculateItemTotal(item))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals Section */}
          <div className="p-6 bg-gray-50 border-t border-gray-200">
            <div className="max-w-sm ml-auto space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Fee</span>
                <span>₹{formatPrice(delivery)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-200 mt-2">
                <span>Total Amount</span>
                <span className="text-green-600">₹{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Info */}
        <div className="grid md:grid-cols-2 gap-8 mt-8">
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Truck className="w-5 h-5 mr-2 text-green-600" />
              Shipping Information
            </h3>
            <div className="space-y-1 text-gray-600">
              <p className="font-medium text-gray-800">{orderDetails.shippingAddress?.label || 'Delivery Address'}</p>
              <p>{orderDetails.shippingAddress?.street}</p>
              <p>{orderDetails.shippingAddress?.city}, {orderDetails.shippingAddress?.state} - {orderDetails.shippingAddress?.pincode}</p>
              <p className="pt-2"><strong>Phone:</strong> {orderDetails.shippingAddress?.phone}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <CreditCard className="w-5 h-5 mr-2 text-green-600" />
              Payment Details
            </h3>
            <div className="space-y-1 text-gray-600">
              <p><strong>Method:</strong> {orderDetails.paymentMethod}</p>
              <p><strong>Status:</strong> <span className="font-medium text-green-700 capitalize">{orderDetails.paymentStatus}</span></p>
              <p><strong>Transaction ID:</strong> {orderDetails.paymentDetails?.transactionId || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link
            to="/products"
            className="w-full sm:w-auto flex-shrink-0 bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-transform hover:scale-105"
          >
            Continue Shopping
          </Link>
          <Link
            to="/orders"
            className="w-full sm:w-auto flex-shrink-0 bg-white text-gray-700 border border-gray-300 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;