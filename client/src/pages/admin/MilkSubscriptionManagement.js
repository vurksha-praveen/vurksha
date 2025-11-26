import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Milk,
  Calendar,
  MapPin,
  Clock,
  User,
  Phone,
  Mail,
  Edit,
  Eye,
  RefreshCw,
  CheckCircle,
  XCircle,
  Pause,
  Play,
  Truck
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { adminAPI } from '../../services/api';

const MilkSubscriptionManagement = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({});

  const statusFilters = ['all', 'active', 'paused', 'cancelled', 'completed'];
  const planFilters = ['all', '0.5L', '1L'];

  useEffect(() => {
    loadSubscriptions();
  }, []);

  useEffect(() => {
    filterSubscriptions();
  }, [subscriptions, searchQuery, statusFilter, planFilter]);

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAllMilkSubscriptions();
      if (response.data.status === 'success') {
        setSubscriptions(response.data.data);
      } else {
        toast.error('Failed to load subscriptions');
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error);
      toast.error('Error loading subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const filterSubscriptions = () => {
    let filtered = subscriptions;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(sub => sub.status === statusFilter);
    }

    if (planFilter !== 'all') {
      filtered = filtered.filter(sub => sub.plan === planFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(sub =>
        sub.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.user?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub._id.toString().includes(searchQuery)
      );
    }

    setFilteredSubscriptions(filtered);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'paused': return <Pause className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const updateSubscriptionStatus = async (subscriptionId, newStatus) => {
    try {
      const response = await adminAPI.updateMilkSubscriptionStatus(subscriptionId, newStatus);
      if (response.data.status === 'success') {
        toast.success(`Subscription status updated to ${newStatus}`);
        loadSubscriptions(); // Refresh the list
      } else {
        toast.error('Failed to update subscription status');
      }
    } catch (error) {
      console.error('Error updating subscription status:', error);
      toast.error('Error updating subscription status');
    }
  };

  const updateDeliveryInfo = async (subscriptionId, deliveryData) => {
    try {
      const response = await adminAPI.updateMilkSubscriptionDelivery(subscriptionId, deliveryData);
      if (response.data.status === 'success') {
        toast.success('Delivery information updated');
        loadSubscriptions();
        setShowEditModal(false);
      } else {
        toast.error('Failed to update delivery information');
      }
    } catch (error) {
      console.error('Error updating delivery info:', error);
      toast.error('Error updating delivery information');
    }
  };

  const viewSubscriptionDetails = (subscription) => {
    setSelectedSubscription(subscription);
    setShowDetailsModal(true);
  };

  const editSubscription = (subscription) => {
    setSelectedSubscription(subscription);
    setEditData({
      deliveriesCompleted: subscription.deliveriesCompleted || 0,
      nextDeliveryDate: subscription.nextDeliveryDate ? new Date(subscription.nextDeliveryDate).toISOString().split('T')[0] : ''
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    updateDeliveryInfo(selectedSubscription._id, editData);
  };

  const SubscriptionDetailsModal = () => {
    if (!showDetailsModal || !selectedSubscription) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Milk Subscription Details - {selectedSubscription._id.slice(-8)}
              </h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Status */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Subscription Status</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${getStatusColor(selectedSubscription.status)}`}>
                  {getStatusIcon(selectedSubscription.status)}
                  <span className="capitalize">{selectedSubscription.status}</span>
                </span>
              </div>
              <div className="flex space-x-2">
                {['active', 'paused', 'cancelled', 'completed'].map(status => (
                  <button
                    key={status}
                    onClick={() => {
                      updateSubscriptionStatus(selectedSubscription._id, status);
                      setShowDetailsModal(false);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      selectedSubscription.status === status
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span>{selectedSubscription.user?.name || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span>{selectedSubscription.user?.email || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{selectedSubscription.user?.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Delivery Information</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                    <span>{selectedSubscription.deliveryAddress}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{selectedSubscription.deliveryTime}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Subscription Details */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Subscription Details</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Plan:</span>
                  <p className="font-medium">{selectedSubscription.plan}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Quantity:</span>
                  <p className="font-medium">{selectedSubscription.quantity}L per day</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Duration:</span>
                  <p className="font-medium">{selectedSubscription.duration} days</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Price:</span>
                  <p className="font-medium">₹{selectedSubscription.price}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Start Date:</span>
                  <p className="font-medium">{new Date(selectedSubscription.startDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">End Date:</span>
                  <p className="font-medium">{new Date(selectedSubscription.endDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Milk Type:</span>
                  <p className="font-medium capitalize">{selectedSubscription.milkType || 'mixed'}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Payment Status:</span>
                  <p className={`font-medium ${selectedSubscription.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedSubscription.paymentStatus.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>

            {/* Delivery Progress */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Delivery Progress</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Completed:</span>
                  <p className="font-medium">{selectedSubscription.deliveriesCompleted || 0}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Remaining:</span>
                  <p className="font-medium">{selectedSubscription.deliveriesRemaining || selectedSubscription.duration}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Progress:</span>
                  <p className="font-medium">{selectedSubscription.progressPercentage || 0}%</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Next Delivery:</span>
                  <p className="font-medium">
                    {selectedSubscription.nextDeliveryDate ? new Date(selectedSubscription.nextDeliveryDate).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${selectedSubscription.progressPercentage || 0}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
              <button
                onClick={() => editSubscription(selectedSubscription)}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>Update Delivery</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const EditDeliveryModal = () => {
    if (!showEditModal || !selectedSubscription) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-md w-full">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Update Delivery Info</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          </div>

          <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deliveries Completed
              </label>
              <input
                type="number"
                value={editData.deliveriesCompleted}
                onChange={(e) => setEditData({...editData, deliveriesCompleted: parseInt(e.target.value) || 0})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Next Delivery Date
              </label>
              <input
                type="date"
                value={editData.nextDeliveryDate}
                onChange={(e) => setEditData({...editData, nextDeliveryDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Update
              </button>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Milk Subscription Management</h1>
          <p className="text-gray-600">Manage and track all milk delivery subscriptions</p>
        </div>
        <button
          onClick={loadSubscriptions}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search subscriptions by customer name, email, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {statusFilters.map(status => (
              <option key={status} value={status}>
                {status === 'all' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {planFilters.map(plan => (
              <option key={plan} value={plan}>
                {plan === 'all' ? 'All Plans' : plan}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Subscriptions ({filteredSubscriptions.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subscription ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Plan
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Progress
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Next Delivery
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSubscriptions.map((subscription) => (
                <tr key={subscription._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {subscription._id.slice(-8)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {subscription.user?.name || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {subscription.user?.email || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {subscription.plan} ({subscription.quantity}L)
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center space-x-1 w-fit ${getStatusColor(subscription.status)}`}>
                      {getStatusIcon(subscription.status)}
                      <span className="capitalize">{subscription.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {subscription.deliveriesCompleted || 0}/{subscription.duration}
                    ({subscription.progressPercentage || 0}%)
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {subscription.nextDeliveryDate ? new Date(subscription.nextDeliveryDate).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => viewSubscriptionDetails(subscription)}
                        className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => editSubscription(subscription)}
                        className="text-green-600 hover:text-green-900 p-1 hover:bg-green-50 rounded"
                        title="Update Delivery"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSubscriptions.length === 0 && (
          <div className="p-12 text-center">
            <Milk className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No subscriptions found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </div>

      {/* Modals */}
      <SubscriptionDetailsModal />
      <EditDeliveryModal />
    </div>
  );
};

export default MilkSubscriptionManagement;
