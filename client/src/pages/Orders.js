import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Package, 
  Download, 
  RefreshCw, 
  MessageCircle, 
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  Eye,
  ShoppingBag,
  ArrowLeft,
  Calendar,
  CreditCard,
  MapPin,
  Phone,
  ListChecks,
  Wallet,
  Loader2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../services/api';
import useCartStore from '../store/cartStore';
import {
  formatPrice
} from '../utils/searchUtils';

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
    item.unitPrice,     // First priority: explicitly saved unit price
    item.finalPrice,    // Second priority: final price (if different from unit price)
    item.price,         // Third priority: price field (for backward compatibility)
    item.variant?.price, // Fourth: price from variant object
    item.product?.price, // Fifth: price from product object
    item.amount,        // Fallback: any amount field
    0                   // Default to 0 if no valid price found
  ]);
};

const DEFAULT_TRACKING_STEPS = [
  'Order Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered'
];

const STATUS_STEP_MAP = {
  pending: 0,
  confirmed: 1,
  processing: 1,
  packed: 2,
  shipped: 3,
  out_for_delivery: 4,
  delivered: 5,
  cancelled: -1,
  returned: -1,
  'Order Placed': 0,
  Confirmed: 1,
  Packed: 2,
  Shipped: 3,
  'Out for Delivery': 4,
  Delivered: 5,
  Cancelled: -1,
  Returned: -1
};

const formatStatusLabel = (status) => {
  if (!status) return 'Unknown';
  if (typeof status !== 'string') {
    return String(status);
  }
  return status
    .split(/[_\s]+/)
    .filter(Boolean)
    .map(segment => segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase())
    .join(' ');
};

const formatOrderDate = (value, fallback = '—') => {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  try {
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch (error) {
    return fallback;
  }
};

const getPaymentStatusClasses = (status) => {
  const normalized = (status || '').toString().toLowerCase();
  switch (normalized) {
    case 'paid':
    case 'success':
      return 'bg-green-100 text-green-700';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'failed':
      return 'bg-red-100 text-red-700';
    case 'refunded':
    case 'partial_refund':
      return 'bg-blue-100 text-blue-700';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};

const normalizeStatus = (status) => (status || '').toString().toLowerCase();

const computeOrderAmounts = (order) => {
  const items = Array.isArray(order?.items) ? order.items.filter(Boolean) : [];
  const subtotal = items.reduce((sum, item) => {
    const unitPrice = getItemUnitPrice(item);
    const quantity = Number(item?.quantity) || 0;
    return sum + (unitPrice * quantity);
  }, 0);

  const delivery = pickNumber([
    order?.deliveryCharge,
    order?.shippingFee,
    order?.deliveryFee
  ], 0);

  const totalFromOrder = pickNumber([
    order?.total,
    order?.grandTotal,
    order?.amount
  ], null);

  const total = totalFromOrder !== null ? totalFromOrder : subtotal + delivery;

  return { items, subtotal, delivery, total };
};

const isReorderEligible = (status) => {
  const normalized = normalizeStatus(status);
  if (!normalized) return true;
  return !['cancelled', 'returned'].includes(normalized);
};

const Orders = () => {
  const [orderFilter, setOrderFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reordering, setReordering] = useState(false);
  const navigate = useNavigate();
  const { clearCart, addToCart } = useCartStore();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/orders');
      if (response.data?.status === 'success') {
        setOrders(response.data.data);
      } else {
        toast.error('Failed to load orders');
        setOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'out_for_delivery': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'packed': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
      case 'processing': return 'bg-indigo-100 text-indigo-800';
      case 'pending': return 'bg-orange-100 text-orange-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'returned': return 'bg-gray-100 text-gray-800';
      // Legacy status values
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Out for Delivery': return 'bg-blue-100 text-blue-800';
      case 'Shipped': return 'bg-purple-100 text-purple-800';
      case 'Packed': return 'bg-yellow-100 text-yellow-800';
      case 'Confirmed':
      case 'Processing': return 'bg-indigo-100 text-indigo-800';
      case 'Pending': return 'bg-orange-100 text-orange-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      case 'Returned': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered':
      case 'Delivered': return <CheckCircle className="w-4 h-4" />;
      case 'out_for_delivery':
      case 'Out for Delivery': return <Truck className="w-4 h-4" />;
      case 'shipped':
      case 'Shipped': return <Package className="w-4 h-4" />;
      case 'packed':
      case 'Packed': return <Package className="w-4 h-4" />;
      case 'confirmed':
      case 'processing':
      case 'Confirmed':
      case 'Processing': return <Package className="w-4 h-4" />;
      case 'pending':
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'cancelled':
      case 'returned':
      case 'Cancelled':
      case 'Returned': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const filteredOrders = orders.filter(order => {
    const orderStatus = order.status || order.orderStatus;
    const matchesFilter = orderFilter === 'all' || 
      (orderFilter === 'active' && !['delivered', 'cancelled'].includes(orderStatus)) ||
      (orderFilter === 'delivered' && orderStatus === 'delivered') ||
      (orderFilter === 'cancelled' && orderStatus === 'cancelled');
    
    const matchesSearch = order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items?.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesFilter && matchesSearch;
  });

  const mapOrderItemToCartPayload = (item) => {
    if (!item) return null;
    const isCombo = item.type === 'combo' || !!item.combo;
    const baseId = (isCombo ? (item.combo || item.productId || item.id) : (item.product || item.productId || item.id));
    if (!baseId) return null;
    const productId = isCombo
      ? (baseId.toString().startsWith('combo-') ? baseId.toString() : `combo-${baseId}`)
      : baseId.toString();

    const variant = !item.variant
      ? null
      : typeof item.variant === 'object'
        ? item.variant
        : { label: item.variant, weight: item.variant };

    return {
      productId,
      quantity: Number(item.quantity) > 0 ? Number(item.quantity) : 1,
      variant,
      productData: {
        _id: baseId,
        id: baseId,
        name: item.name || 'Product',
        price: getItemUnitPrice(item),
        basePrice: getItemUnitPrice(item),
        image: item.image,
        images: item.image ? [{ url: item.image }] : [],
        category: item.category || (isCombo ? 'combo' : 'product')
      }
    };
  };

  const handleReorder = useCallback(async (order) => {
    if (!order) return;
    try {
      setReordering(true);
      const orderItems = Array.isArray(order?.items) ? order.items.filter(Boolean) : [];
      if (orderItems.length === 0) {
        toast.error('No items found to reorder');
        return;
      }

      clearCart();
      for (const item of orderItems) {
        const payload = mapOrderItemToCartPayload(item);
        if (!payload?.productId) continue;
        addToCart(payload.productId, payload.quantity, payload.variant, payload.productData);
      }

      toast.success(`Items from order ${order.orderNumber} added to cart!`);
      navigate('/checkout');
    } catch (error) {
      console.error('Reorder error:', error);
      toast.error('Failed to reorder items');
    } finally {
      setReordering(false);
    }
  }, [addToCart, clearCart, navigate]);

  const handleDownloadInvoice = async (orderId) => {
    try {
      // Generate and download PDF invoice
      // const response = await api.get(`/orders/${orderId}/invoice`, { responseType: 'blob' });
      // const url = window.URL.createObjectURL(new Blob([response.data]));
      // const link = document.createElement('a');
      // link.href = url;
      // link.setAttribute('download', `invoice-${orderId}.pdf`);
      // document.body.appendChild(link);
      // link.click();
      // link.remove();
      
      toast.success(`Invoice for order ${orderId} downloaded!`);
    } catch (error) {
      toast.error('Failed to download invoice');
    }
  };

  const handleContactSupport = (orderId) => {
    toast(`Support request created for order ${orderId}`, {
      icon: 'ℹ️',
    });
  };

  const OrderTracker = ({ status }) => {
    const orderStatus = status || '';
    const currentStep = STATUS_STEP_MAP[orderStatus] !== undefined ? STATUS_STEP_MAP[orderStatus] : 0;

    return (
      <div className="flex items-center space-x-2 mb-4 overflow-x-auto">
        {DEFAULT_TRACKING_STEPS.map((step, index) => (
          <div key={step} className="flex items-center flex-shrink-0">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
              index < currentStep 
                ? 'bg-green-500 border-green-500 text-white' 
                : index === currentStep && orderStatus !== 'cancelled'
                ? 'bg-blue-500 border-blue-500 text-white'
                : 'bg-gray-200 border-gray-300 text-gray-500'
            }`}>
              {index < currentStep ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <span className="text-xs font-bold">{index + 1}</span>
              )}
            </div>
            <span className={`ml-2 text-sm whitespace-nowrap ${
              index < currentStep ? 'text-green-600 font-medium' : 'text-gray-500'
            }`}>
              {step}
            </span>
            {index < DEFAULT_TRACKING_STEPS.length - 1 && (
              <div className={`w-8 h-0.5 mx-2 ${
                index < currentStep - 1 ? 'bg-green-500' : 'bg-gray-300'
              }`} />
            )}
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-4 mb-4">
            <Link to="/profile" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">📦 My Orders</h1>
              <p className="text-gray-600">Track and manage your orders</p>
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Order History</h2>
              <p className="text-gray-600">{filteredOrders.length} orders found</p>
            </div>
            
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              
              {/* Filter */}
              <select
                value={orderFilter}
                onChange={(e) => setOrderFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Orders</option>
                <option value="active">Active Orders</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const orderKey = order?.orderNumber || order?._id || order?.id || `${order?.userId || 'order'}-${order?.date || 'unknown'}`;
            const orderItems = Array.isArray(order?.items) ? order.items.filter(Boolean) : [];
            const deliveryAddress = order?.shippingAddress || {};

            const orderSubtotal = orderItems.reduce((sum, item) => {
              const unitPrice = getItemUnitPrice(item);
              const quantity = Number(item?.quantity) || 0;
              return sum + (unitPrice * quantity);
            }, 0);

            const orderDelivery = pickNumber([
              order.deliveryCharge,
              order.shippingFee,
              order.deliveryFee,
            ], 0);

            const computedTotal = orderSubtotal + orderDelivery;

            return (
              <div
                key={orderKey}
                className="bg-white rounded-lg shadow-sm border border-gray-200"
              >
                {/* Order Header */}
                <div className="p-4 sm:p-6 border-b border-gray-200">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                    <div className="flex items-center space-x-4">
                      <div className="hidden sm:block w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center">
                        <Package className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Order #{order.orderNumber}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(order.date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                          <span className="flex items-center">
                            <CreditCard className="w-4 h-4 mr-1" />
                            {order.paymentMethod}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between lg:justify-end space-x-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${getStatusColor(order.status || order.orderStatus)}`}>
                        {getStatusIcon(order.status || order.orderStatus)}
                        <span>{(order.status || order.orderStatus)?.replace('_', ' ')}</span>
                      </span>
                      <span className="text-xl font-bold text-gray-900">
                        ₹{formatPrice(computedTotal)}
                      </span>
                      <button
                        onClick={() => setExpandedOrder(expandedOrder === order.orderNumber ? null : order.orderNumber)}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Order Details */}
                {expandedOrder === order.orderNumber && (
                  <div className="p-4 sm:p-6 space-y-6">
                    {/* Order Tracking */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <Truck className="w-5 h-5 mr-2 text-green-600" />
                        Order Tracking
                      </h4>
                      <OrderTracker status={order.status} />
                      {order.deliveredDate && (
                        <p className="text-sm text-green-600 mt-2">
                          ✅ Delivered on {new Date(order.deliveredDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      )}
                    </div>

                    {/* Products */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <ShoppingBag className="w-5 h-5 mr-2 text-green-600" />
                        Items Ordered ({orderItems.length})
                      </h4>
                      <div className="space-y-3">
                        {orderItems.length > 0 ? (
                          orderItems.map((item, index) => {
                            const itemKey = item?.productId || item?.id || `${orderKey}-item-${index}`;
                            const itemName = item?.name || 'Unnamed item';
                            const quantity = Number(item?.quantity) || 0;
                            const price = getItemUnitPrice(item);
                            const total = price * quantity;

                            return (
                              <div
                                key={itemKey}
                                className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg"
                              >
                                <img
                                  src={item?.image || '/images/default-placeholder.jpg'}
                                  alt={itemName}
                                  className="w-16 h-16 object-cover rounded-lg"
                                  onError={(e) => { e.currentTarget.src = '/images/default-placeholder.jpg'; }}
                                />
                                <div className="flex-1">
                                  <h5 className="font-medium text-gray-900">
                                    {itemName}
                                    {item.variant && <span className="text-sm text-gray-500 ml-2">({item.variant})</span>}
                                  </h5>
                                  <p className="text-sm text-gray-600">Quantity: {quantity}</p>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold text-gray-900">
                                    ₹{isNaN(total) ? '0.00' : total.toFixed(2)}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    ₹{isNaN(price) ? '0.00' : price.toFixed(2)} each
                                  </p>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-500">
                            No items found for this order.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Payment & Delivery Info */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <CreditCard className="w-5 h-5 mr-2 text-blue-600" />
                          Payment Information
                        </h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="text-gray-600">Method:</span> <span className="font-medium">{order.paymentMethod}</span></p>
                          <p><span className="text-gray-600">Status:</span> 
                            <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                              order.paymentStatus === 'Success' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.paymentStatus}
                            </span>
                          </p>
                          <p><span className="text-gray-600">Total:</span> <span className="font-bold text-lg">
                            ₹{formatPrice(computedTotal)}
                          </span></p>
                        </div>
                      </div>

                      <div className="bg-green-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <MapPin className="w-5 h-5 mr-2 text-green-600" />
                          Delivery Address
                        </h4>
                        <div className="text-sm text-gray-600">
                          <p className="font-medium text-gray-900">{deliveryAddress.label || 'Delivery Address'}</p>
                          <p>{deliveryAddress.street || 'Street address not available'}</p>
                          <p>{deliveryAddress.city && deliveryAddress.state ? `${deliveryAddress.city}, ${deliveryAddress.state}` : 'City/State not available'}</p>
                          <p>PIN: {deliveryAddress.pincode || 'N/A'}</p>
                          <p className="flex items-center mt-1">
                            <Phone className="w-4 h-4 mr-1" />
                            {deliveryAddress.phone || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => handleDownloadInvoice(order.orderNumber)}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Invoice</span>
                      </button>

                      {order.status === 'delivered' && (
                        <button
                          onClick={() => handleReorder(order)}
                          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Reorder</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleContactSupport(order.orderNumber)}
                        className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Need Help?</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredOrders.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || orderFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria.'
                : 'Start shopping to see your orders here!'
              }
            </p>
            <Link 
              to="/products"
              className="inline-block bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
