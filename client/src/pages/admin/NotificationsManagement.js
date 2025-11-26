import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Bell, 
  Send, 
  Users, 
  Mail, 
  MessageSquare,
  Smartphone,
  Plus,
  Search,
  Eye,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  Edit,
  X
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const NotificationsManagement = () => {
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [notificationForm, setNotificationForm] = useState({
    title: '',
    message: '',
    type: 'general',
    channel: 'push',
    targetAudience: 'all',
    scheduledTime: '',
    isScheduled: false
  });

  const titleRef = useRef(null);

  const notificationTypes = [
    { value: 'general', label: 'General', color: 'bg-blue-100 text-blue-800' },
    { value: 'order', label: 'Order Update', color: 'bg-green-100 text-green-800' },
    { value: 'promotion', label: 'Promotion', color: 'bg-purple-100 text-purple-800' },
    { value: 'system', label: 'System', color: 'bg-red-100 text-red-800' },
    { value: 'delivery', label: 'Delivery', color: 'bg-orange-100 text-orange-800' }
  ];

  const channels = [
    { value: 'push', label: 'Push Notification', icon: Bell },
    { value: 'email', label: 'Email', icon: Mail },
    { value: 'sms', label: 'SMS', icon: Smartphone },
    { value: 'in-app', label: 'In-App', icon: MessageSquare }
  ];

  const audiences = [
    { value: 'all', label: 'All Users' },
    { value: 'active', label: 'Active Users' },
    { value: 'new', label: 'New Users' },
    { value: 'premium', label: 'Premium Users' },
    { value: 'inactive', label: 'Inactive Users' }
  ];

  const statusFilters = ['all', 'sent', 'scheduled', 'draft', 'failed'];

  useEffect(() => {
    loadNotifications();
  }, []);


  const loadNotifications = () => {
    const sampleNotifications = [
      {
        id: 'NOT001',
        title: 'Welcome to VURKSHA!',
        message: 'Thank you for joining VURKSHA. Get 20% off on your first order with code WELCOME20.',
        type: 'promotion',
        channel: 'push',
        targetAudience: 'new',
        status: 'sent',
        sentAt: '2025-11-02T10:30:00Z',
        recipientCount: 45,
        deliveredCount: 42,
        openedCount: 38,
        clickedCount: 15
      },
      {
        id: 'NOT002',
        title: 'Your Order is Out for Delivery',
        message: 'Your order #ORD001 is out for delivery and will reach you soon.',
        type: 'order',
        channel: 'push',
        targetAudience: 'all',
        status: 'sent',
        sentAt: '2025-11-02T14:15:00Z',
        recipientCount: 1,
        deliveredCount: 1,
        openedCount: 1,
        clickedCount: 0
      },
      {
        id: 'NOT003',
        title: 'Weekend Special Offers',
        message: 'Don\'t miss our weekend special offers! Up to 30% off on fresh fruits.',
        type: 'promotion',
        channel: 'email',
        targetAudience: 'active',
        status: 'scheduled',
        scheduledAt: '2025-11-03T09:00:00Z',
        recipientCount: 0,
        deliveredCount: 0,
        openedCount: 0,
        clickedCount: 0
      },
      {
        id: 'NOT004',
        title: 'System Maintenance Notice',
        message: 'Our system will be under maintenance on Nov 5th from 2 AM to 4 AM.',
        type: 'system',
        channel: 'push',
        targetAudience: 'all',
        status: 'draft',
        recipientCount: 0,
        deliveredCount: 0,
        openedCount: 0,
        clickedCount: 0
      }
    ];
    setNotifications(sampleNotifications);
  };

  const filterNotifications = useCallback(() => {
    let filtered = notifications;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(notification => notification.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(notification => notification.type === typeFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(notification =>
        notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.message.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredNotifications(filtered);
  }, [notifications, searchQuery, statusFilter, typeFilter]);

  useEffect(() => {
    filterNotifications();
  }, [filterNotifications]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'sent': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent': return <CheckCircle className="w-4 h-4" />;
      case 'scheduled': return <Clock className="w-4 h-4" />;
      case 'draft': return <Edit className="w-4 h-4" />;
      case 'failed': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type) => {
    const typeConfig = notificationTypes.find(t => t.value === type);
    return typeConfig ? typeConfig.color : 'bg-gray-100 text-gray-800';
  };

  const handleCreateNotification = () => {
    setNotificationForm({
      title: '',
      message: '',
      type: 'general',
      channel: 'push',
      targetAudience: 'all',
      scheduledTime: '',
      isScheduled: false
    });
    setShowCreateModal(true);
  };

  const handleSendNotification = () => {
    if (!notificationForm.title || !notificationForm.message) {
      toast.error('Please fill in title and message');
      return;
    }

    const newNotification = {
      id: `NOT${Date.now()}`,
      title: notificationForm.title,
      message: notificationForm.message,
      type: notificationForm.type,
      channel: notificationForm.channel,
      targetAudience: notificationForm.targetAudience,
      status: notificationForm.isScheduled ? 'scheduled' : 'sent',
      sentAt: notificationForm.isScheduled ? null : new Date().toISOString(),
      scheduledAt: notificationForm.isScheduled ? new Date(notificationForm.scheduledTime).toISOString() : null,
      recipientCount: Math.floor(Math.random() * 100) + 10,
      deliveredCount: 0,
      openedCount: 0,
      clickedCount: 0
    };

    setNotifications([newNotification, ...notifications]);
    toast.success(notificationForm.isScheduled ? 'Notification scheduled successfully' : 'Notification sent successfully');
    setShowCreateModal(false);
  };

  const handleDeleteNotification = (notificationId) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      setNotifications(notifications.filter(n => n.id !== notificationId));
      toast.success('Notification deleted successfully');
    }
  };

  const CreateNotificationModal = () => {
    if (!showCreateModal) return null;

    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={() => setShowCreateModal(false)}
        role="presentation"
      >
        <div
          className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-notification-title"
        >
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 id="create-notification-title" className="text-xl font-semibold text-gray-900">Create Notification</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                ref={titleRef}
                autoFocus
                value={notificationForm.title}
                onChange={(e) => setNotificationForm({...notificationForm, title: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter notification title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message *
              </label>
              <textarea
                value={notificationForm.message}
                onChange={(e) => setNotificationForm({...notificationForm, message: e.target.value})}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter notification message"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <select
                  value={notificationForm.type}
                  onChange={(e) => setNotificationForm({...notificationForm, type: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {notificationTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Channel
                </label>
                <select
                  value={notificationForm.channel}
                  onChange={(e) => setNotificationForm({...notificationForm, channel: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {channels.map(channel => (
                    <option key={channel.value} value={channel.value}>{channel.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Audience
                </label>
                <select
                  value={notificationForm.targetAudience}
                  onChange={(e) => setNotificationForm({...notificationForm, targetAudience: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {audiences.map(audience => (
                    <option key={audience.value} value={audience.value}>{audience.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={notificationForm.isScheduled}
                  onChange={(e) => setNotificationForm({...notificationForm, isScheduled: e.target.checked})}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <span className="ml-2 text-sm text-gray-700">Schedule for later</span>
              </label>
            </div>

            {notificationForm.isScheduled && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Scheduled Time
                </label>
                <input
                  type="datetime-local"
                  value={notificationForm.scheduledTime}
                  onChange={(e) => setNotificationForm({...notificationForm, scheduledTime: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
            <button
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSendNotification}
              className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>{notificationForm.isScheduled ? 'Schedule' : 'Send Now'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Accessibility: focus title input when modal opens and close on Escape
  useEffect(() => {
    if (!showCreateModal) return undefined;

    // ensure title is focused
    titleRef.current?.focus();

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setShowCreateModal(false);
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [showCreateModal]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600">Send notifications to your users</p>
        </div>
        <button
          onClick={handleCreateNotification}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Create Notification</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sent</p>
              <p className="text-2xl font-bold text-gray-900">{notifications.filter(n => n.status === 'sent').length}</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Scheduled</p>
              <p className="text-2xl font-bold text-blue-600">{notifications.filter(n => n.status === 'scheduled').length}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Drafts</p>
              <p className="text-2xl font-bold text-gray-600">{notifications.filter(n => n.status === 'draft').length}</p>
            </div>
            <div className="p-3 rounded-full bg-gray-100">
              <Edit className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Rate</p>
              <p className="text-2xl font-bold text-purple-600">85%</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <Eye className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All Types</option>
            {notificationTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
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
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Notifications ({filteredNotifications.length})
          </h2>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredNotifications.map((notification) => {
            const ChannelIcon = channels.find(c => c.value === notification.channel)?.icon || Bell;
            
            return (
              <div key={notification.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">{notification.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(notification.type)}`}>
                        {notificationTypes.find(t => t.value === notification.type)?.label}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center space-x-1 ${getStatusColor(notification.status)}`}>
                        {getStatusIcon(notification.status)}
                        <span className="capitalize">{notification.status}</span>
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{notification.message}</p>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <ChannelIcon className="w-4 h-4" />
                        <span>{channels.find(c => c.value === notification.channel)?.label}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{audiences.find(a => a.value === notification.targetAudience)?.label}</span>
                      </div>
                      {notification.sentAt && (
                        <span>Sent: {new Date(notification.sentAt).toLocaleDateString('en-IN')}</span>
                      )}
                      {notification.scheduledAt && (
                        <span>Scheduled: {new Date(notification.scheduledAt).toLocaleDateString('en-IN')}</span>
                      )}
                    </div>

                    {notification.status === 'sent' && (
                      <div className="mt-3 grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Recipients:</span>
                          <span className="ml-1 font-medium">{notification.recipientCount}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Delivered:</span>
                          <span className="ml-1 font-medium">{notification.deliveredCount}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Opened:</span>
                          <span className="ml-1 font-medium">{notification.openedCount}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Clicked:</span>
                          <span className="ml-1 font-medium">{notification.clickedCount}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleDeleteNotification(notification.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredNotifications.length === 0 && (
          <div className="p-12 text-center">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications found</h3>
            <p className="text-gray-600">Create your first notification to get started.</p>
          </div>
        )}
      </div>

      {/* Create Notification Modal */}
      <CreateNotificationModal />
    </div>
  );
};

export default NotificationsManagement;
