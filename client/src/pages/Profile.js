import React, { useState, useEffect } from 'react';
import { 
  User, 
  Package, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Download, 
  RefreshCw, 
  MessageCircle, 
  Star,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Filter,
  Search,
  Eye,
  ShoppingBag,
  Milk
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import { toast } from 'react-hot-toast';
import { getPlaceholderImage } from '../utils/constants';
import api from '../services/api';

const Profile = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [orderFilter, setOrderFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [subscriptions, setSubscriptions] = useState([]);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  // Sample orders data (replace with API call)
  const [orders, setOrders] = useState([
    {
      orderId: 'ORD20251102A',
      date: '2025-11-02T10:00:00Z',
      items: [
        {
          productId: 'prd123',
          name: 'Fresh Organic Tomatoes',
          quantity: 2,
          price: 45,
          image: '/images/profile/avatar.svg'
        },
        {
          productId: 'prd456',
          name: 'Spinach Bundle',
          quantity: 1,
          price: 25,
          image: getPlaceholderImage()
        }
      ],
      totalAmount: 115,
      paymentMethod: 'UPI',
      paymentStatus: 'Success',
      deliveryAddress: {
        name: 'Harsha Prince',
        phone: '9876543210',
        address: '123 Market Road, Madanapalle',
        pincode: '517325'
      },
      orderStatus: 'Delivered',
      expectedDelivery: '2025-11-04T00:00:00Z',
      tracking: ['Ordered', 'Packed', 'Shipped', 'Delivered'],
      currentStep: 4
    },
    {
      orderId: 'ORD20251028B',
      date: '2025-10-28T15:30:00Z',
      items: [
        {
          productId: 'prd789',
          name: 'Daily Veggie Pack',
          quantity: 1,
          price: 199,
          image: getPlaceholderImage()
        }
      ],
      totalAmount: 219,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      deliveryAddress: {
        name: 'Harsha Prince',
        phone: '9876543210',
        address: '123 Market Road, Madanapalle',
        pincode: '517325'
      },
      orderStatus: 'Out for Delivery',
      expectedDelivery: '2025-11-02T18:00:00Z',
      tracking: ['Ordered', 'Packed', 'Shipped', 'Out for Delivery'],
      currentStep: 3
    },
    {
      orderId: 'ORD20251025C',
      date: '2025-10-25T09:15:00Z',
      items: [
        {
          productId: 'prd101',
          name: 'Fruit Basket Combo',
          quantity: 1,
          price: 349,
          image: getPlaceholderImage()
        }
      ],
      totalAmount: 349,
      paymentMethod: 'Card',
      paymentStatus: 'Success',
      deliveryAddress: {
        name: 'Harsha Prince',
        phone: '9876543210',
        address: '123 Market Road, Madanapalle',
        pincode: '517325'
      },
      orderStatus: 'Cancelled',
      expectedDelivery: null,
      tracking: ['Ordered', 'Cancelled'],
      currentStep: 1
    }
  ]);

  const loadSubscriptions = async () => {
    try {
      setSubscriptionsLoading(true);
      const response = await api.get('/subscriptions/milk-subscription');
      if (response.data.status === 'success') {
        setSubscriptions(response.data.data);
      } else {
        console.error('Failed to load subscriptions');
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error);
      // For demo, set sample data
      setSubscriptions([
        {
          _id: 'sub123456789',
          plan: '1L',
          quantity: 1,
          duration: 30,
          price: 1600,
          startDate: '2025-11-01T00:00:00Z',
          endDate: '2025-12-01T00:00:00Z',
          status: 'active',
          deliveryAddress: '123 Market Road, Madanapalle, Andhra Pradesh - 517325',
          deliveryTime: 'Morning',
          milkType: 'cow',
          deliveriesCompleted: 15,
          deliveriesRemaining: 15,
          nextDeliveryDate: '2025-11-16T00:00:00Z',
          progressPercentage: 50
        }
      ]);
    } finally {
      setSubscriptionsLoading(false);
    }
  };

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Out for Delivery': return 'bg-blue-100 text-blue-800';
      case 'Shipped': return 'bg-purple-100 text-purple-800';
      case 'Packed': return 'bg-yellow-100 text-yellow-800';
      case 'Ordered': return 'bg-orange-100 text-orange-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Delivered': return <CheckCircle className="w-4 h-4" />;
      case 'Out for Delivery': return <Truck className="w-4 h-4" />;
      case 'Shipped': return <Package className="w-4 h-4" />;
      case 'Packed': return <Package className="w-4 h-4" />;
      case 'Ordered': return <Clock className="w-4 h-4" />;
      case 'Cancelled': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesFilter = orderFilter === 'all' || 
      (orderFilter === 'active' && !['Delivered', 'Cancelled'].includes(order.orderStatus)) ||
      (orderFilter === 'delivered' && order.orderStatus === 'Delivered') ||
      (orderFilter === 'cancelled' && order.orderStatus === 'Cancelled');
    
    const matchesSearch = order.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesFilter && matchesSearch;
  });

  const handleReorder = (order) => {
    // Add items to cart
    toast.success(`Items from order ${order.orderId} added to cart!`);
  };

  const handleDownloadInvoice = (orderId) => {
    // Generate and download PDF invoice
    toast.success(`Invoice for order ${orderId} downloaded!`);
  };

  const handleContactSupport = (orderId) => {
    toast(`Support request created for order ${orderId}`, {
      icon: 'ℹ️',
    });
  };

  const handleSaveProfile = async () => {
    try {
      // API call to update profile
      // await api.put('/auth/profile', editedProfile);
      
      // Update local state (in real app, this would come from API response)
      // updateUser(editedProfile);
      
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const handleCancelEdit = () => {
    setEditedProfile({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || ''
    });
    setIsEditing(false);
  };

  const OrderTracker = ({ tracking, currentStep, status }) => {
    return (
      <div className="flex items-center space-x-2 mb-4">
        {tracking.map((step, index) => (
          <div key={index} className="flex items-center">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
              index < currentStep 
                ? 'bg-green-500 border-green-500 text-white' 
                : index === currentStep && status !== 'Cancelled'
                ? 'bg-blue-500 border-blue-500 text-white'
                : 'bg-gray-200 border-gray-300 text-gray-500'
            }`}>
              {index < currentStep ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <span className="text-xs font-bold">{index + 1}</span>
              )}
            </div>
            <span className={`ml-2 text-sm ${
              index < currentStep ? 'text-green-600 font-medium' : 'text-gray-500'
            }`}>
              {step}
            </span>
            {index < tracking.length - 1 && (
              <div className={`w-8 h-0.5 mx-2 ${
                index < currentStep - 1 ? 'bg-green-500' : 'bg-gray-300'
              }`} />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">👋 Welcome, {user?.name || 'User'}</h1>
              <p className="text-gray-600">{user?.email || 'user@example.com'}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'profile', label: '👤 Profile Info', icon: User },
                { id: 'subscriptions', label: '🥛 My Subscriptions', icon: Milk },
                { id: 'addresses', label: '📍 Addresses', icon: MapPin }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <tab.icon className="w-4 h-4 inline mr-2" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">👤 Profile Information</h2>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Edit Profile
                </button>
              ) : (
                <div className="space-x-2">
                  <button
                    onClick={handleSaveProfile}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  Full Name
                </label>
                <input
                  type="text"
                  value={isEditing ? editedProfile.name : user?.name || ''}
                  onChange={(e) => isEditing && setEditedProfile({...editedProfile, name: e.target.value})}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 ${
                    isEditing ? 'bg-white' : 'bg-gray-50'
                  }`}
                  readOnly={!isEditing}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-2" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={isEditing ? editedProfile.email : user?.email || ''}
                  onChange={(e) => isEditing && setEditedProfile({...editedProfile, email: e.target.value})}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 ${
                    isEditing ? 'bg-white' : 'bg-gray-50'
                  }`}
                  readOnly={!isEditing}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-2" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={isEditing ? editedProfile.phone : user?.phone || 'Not provided'}
                  onChange={(e) => isEditing && setEditedProfile({...editedProfile, phone: e.target.value})}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 ${
                    isEditing ? 'bg-white' : 'bg-gray-50'
                  }`}
                  readOnly={!isEditing}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Member Since
                </label>
                <input
                  type="text"
                  value="November 2025"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  readOnly
                />
              </div>
            </div>
          </div>
        )}

        {/* Addresses Tab */}
        {activeTab === 'addresses' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">📍 Saved Addresses</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">Home</h3>
                    <p className="text-gray-600 mt-1">
                      123 Market Road, Madanapalle<br />
                      Andhra Pradesh - 517325<br />
                      📞 9876543210
                    </p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                    Default
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Subscriptions Tab */}
        {activeTab === 'subscriptions' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">🥛 My Milk Subscriptions</h2>
              <button
                onClick={loadSubscriptions}
                disabled={subscriptionsLoading}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${subscriptionsLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {subscriptionsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
                <span className="ml-3 text-gray-600">Loading subscriptions...</span>
              </div>
            ) : subscriptions.length === 0 ? (
              <div className="text-center py-12">
                <Milk className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No active subscriptions</h3>
                <p className="text-gray-600 mb-4">You haven't subscribed to any milk delivery plans yet.</p>
                <button
                  onClick={() => window.location.href = '/'}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Browse Plans
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {subscriptions.map((subscription) => (
                  <div key={subscription._id} className="border border-gray-200 rounded-lg p-6">
                    {/* Subscription Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <Milk className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {subscription.plan === '1L' ? '1 Liter' : '0.5 Liter'} Daily Milk
                          </h3>
                          <p className="text-sm text-gray-600">
                            Started {new Date(subscription.startDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                        subscription.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : subscription.status === 'paused'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                      </div>
                    </div>

                    {/* Progress Section */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Delivery Progress</span>
                        <span className="text-sm text-gray-600">
                          {subscription.deliveriesCompleted || 0} / {subscription.duration} days
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-green-600 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${subscription.progressPercentage || 0}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>0 days</span>
                        <span>{subscription.duration} days</span>
                      </div>
                    </div>

                    {/* Subscription Details */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{subscription.quantity}L</div>
                        <div className="text-xs text-gray-600">Daily Quantity</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">₹{subscription.price}</div>
                        <div className="text-xs text-gray-600">Total Amount</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{subscription.deliveriesCompleted || 0}</div>
                        <div className="text-xs text-gray-600">Days Completed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">{subscription.deliveriesRemaining || subscription.duration}</div>
                        <div className="text-xs text-gray-600">Days Remaining</div>
                      </div>
                    </div>

                    {/* Delivery Information */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                      <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                        <Truck className="w-4 h-4 mr-2" />
                        Delivery Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="text-sm text-gray-600">Next Delivery:</span>
                          <p className="font-medium">
                            {subscription.nextDeliveryDate
                              ? new Date(subscription.nextDeliveryDate).toLocaleDateString('en-IN', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })
                              : 'Not scheduled'
                            }
                          </p>
                        </div>
                        <div>
                          <span className="text-sm text-gray-600">Delivery Time:</span>
                          <p className="font-medium">{subscription.deliveryTime}</p>
                        </div>
                        <div className="md:col-span-2">
                          <span className="text-sm text-gray-600">Delivery Address:</span>
                          <p className="font-medium">{subscription.deliveryAddress}</p>
                        </div>
                      </div>
                    </div>

                    {/* Subscription Details */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Milk Type:</span>
                        <p className="font-medium capitalize">{subscription.milkType}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Start Date:</span>
                        <p className="font-medium">{new Date(subscription.startDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">End Date:</span>
                        <p className="font-medium">{new Date(subscription.endDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Payment:</span>
                        <p className="font-medium text-green-600">{subscription.paymentStatus || 'Paid'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
