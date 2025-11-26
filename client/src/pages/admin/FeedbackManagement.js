import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Eye, 
  MessageSquare, 
  Star, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Download,
  BarChart3,
  Users,
  TrendingUp,
  Mail,
  Phone,
  Calendar,
  Tag,
  Reply,
  Archive,
  Trash2
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const FeedbackManagement = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(false);

  const statusOptions = [
    { value: 'all', label: 'All Status', color: 'gray' },
    { value: 'new', label: 'New', color: 'blue' },
    { value: 'in-progress', label: 'In Progress', color: 'yellow' },
    { value: 'resolved', label: 'Resolved', color: 'green' },
    { value: 'closed', label: 'Closed', color: 'gray' }
  ];

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'feedback', label: 'General Feedback' },
    { value: 'complaint', label: 'Complaint' },
    { value: 'suggestion', label: 'Suggestion' },
    { value: 'bug-report', label: 'Bug Report' },
    { value: 'feature-request', label: 'Feature Request' },
    { value: 'support', label: 'Support Request' }
  ];

  const priorityLevels = [
    { value: 'low', label: 'Low', color: 'green' },
    { value: 'medium', label: 'Medium', color: 'yellow' },
    { value: 'high', label: 'High', color: 'orange' },
    { value: 'urgent', label: 'Urgent', color: 'red' }
  ];

  useEffect(() => {
    loadFeedbacks();
  }, []);

  useEffect(() => {
    filterFeedbacks();
  }, [feedbacks, searchQuery, statusFilter, typeFilter, ratingFilter, sortBy, sortOrder]);

  const loadFeedbacks = () => {
    const sampleFeedbacks = [
      {
        id: 'FB001',
        customerName: 'John Doe',
        customerEmail: 'john.doe@email.com',
        customerPhone: '+91 9876543210',
        type: 'feedback',
        subject: 'Great service and fresh products!',
        message: 'I am very satisfied with the quality of vegetables and fruits. The delivery was on time and the products were fresh. Keep up the good work!',
        rating: 5,
        status: 'new',
        priority: 'low',
        orderId: 'ORD123456',
        productId: null,
        attachments: [],
        tags: ['positive', 'delivery', 'quality'],
        assignedTo: null,
        replies: [],
        createdAt: '2025-11-03T10:30:00Z',
        updatedAt: '2025-11-03T10:30:00Z',
        resolvedAt: null,
        source: 'website'
      },
      {
        id: 'FB002',
        customerName: 'Jane Smith',
        customerEmail: 'jane.smith@email.com',
        customerPhone: '+91 9876543211',
        type: 'complaint',
        subject: 'Damaged products received',
        message: 'The tomatoes I received were overripe and some were damaged. This is not acceptable for the price I paid. Please provide a refund or replacement.',
        rating: 2,
        status: 'in-progress',
        priority: 'high',
        orderId: 'ORD123457',
        productId: 'PRD001',
        attachments: ['damage-photo1.jpg', 'damage-photo2.jpg'],
        tags: ['complaint', 'damaged', 'refund'],
        assignedTo: 'admin@vurksha.com',
        replies: [
          {
            id: 'REP001',
            message: 'We apologize for the inconvenience. We will process a replacement order immediately.',
            author: 'Admin',
            createdAt: '2025-11-03T11:00:00Z'
          }
        ],
        createdAt: '2025-11-03T09:15:00Z',
        updatedAt: '2025-11-03T11:00:00Z',
        resolvedAt: null,
        source: 'mobile-app'
      },
      {
        id: 'FB003',
        customerName: 'Mike Johnson',
        customerEmail: 'mike.johnson@email.com',
        customerPhone: '+91 9876543212',
        type: 'suggestion',
        subject: 'Add more organic options',
        message: 'It would be great if you could add more organic vegetables and fruits to your inventory. Many customers are looking for certified organic products.',
        rating: 4,
        status: 'resolved',
        priority: 'medium',
        orderId: null,
        productId: null,
        attachments: [],
        tags: ['suggestion', 'organic', 'inventory'],
        assignedTo: 'product@vurksha.com',
        replies: [
          {
            id: 'REP002',
            message: 'Thank you for your suggestion. We are working on expanding our organic product range and will update you soon.',
            author: 'Product Team',
            createdAt: '2025-11-02T14:30:00Z'
          }
        ],
        createdAt: '2025-11-02T13:45:00Z',
        updatedAt: '2025-11-02T14:30:00Z',
        resolvedAt: '2025-11-02T14:30:00Z',
        source: 'email'
      }
    ];
    setFeedbacks(sampleFeedbacks);
  };

  const filterFeedbacks = () => {
    let filtered = feedbacks;
    
    if (searchQuery) {
      filtered = filtered.filter(feedback =>
        feedback.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(feedback => feedback.status === statusFilter);
    }
    
    if (typeFilter !== 'all') {
      filtered = filtered.filter(feedback => feedback.type === typeFilter);
    }
    
    if (ratingFilter !== 'all') {
      filtered = filtered.filter(feedback => feedback.rating === parseInt(ratingFilter));
    }
    
    // Sort feedbacks
    filtered.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
    
    setFilteredFeedbacks(filtered);
  };

  const handleStatusChange = (feedbackId, newStatus) => {
    const updatedFeedbacks = feedbacks.map(feedback =>
      feedback.id === feedbackId 
        ? { 
            ...feedback, 
            status: newStatus, 
            updatedAt: new Date().toISOString(),
            resolvedAt: newStatus === 'resolved' ? new Date().toISOString() : feedback.resolvedAt
          } 
        : feedback
    );
    setFeedbacks(updatedFeedbacks);
    toast.success(`Feedback status updated to ${newStatus}`);
  };

  const handlePriorityChange = (feedbackId, newPriority) => {
    const updatedFeedbacks = feedbacks.map(feedback =>
      feedback.id === feedbackId 
        ? { ...feedback, priority: newPriority, updatedAt: new Date().toISOString() } 
        : feedback
    );
    setFeedbacks(updatedFeedbacks);
    toast.success(`Priority updated to ${newPriority}`);
  };

  const handleAssignTo = (feedbackId, assignee) => {
    const updatedFeedbacks = feedbacks.map(feedback =>
      feedback.id === feedbackId 
        ? { ...feedback, assignedTo: assignee, updatedAt: new Date().toISOString() } 
        : feedback
    );
    setFeedbacks(updatedFeedbacks);
    toast.success(`Feedback assigned to ${assignee}`);
  };

  const handleReply = (feedback) => {
    setSelectedFeedback(feedback);
    setShowReplyModal(true);
    setReplyText('');
  };

  const submitReply = () => {
    if (!replyText.trim()) {
      toast.error('Please enter a reply message');
      return;
    }

    const newReply = {
      id: `REP${Date.now()}`,
      message: replyText,
      author: 'Admin', // In real app, get from auth context
      createdAt: new Date().toISOString()
    };

    const updatedFeedbacks = feedbacks.map(feedback =>
      feedback.id === selectedFeedback.id 
        ? { 
            ...feedback, 
            replies: [...feedback.replies, newReply],
            status: feedback.status === 'new' ? 'in-progress' : feedback.status,
            updatedAt: new Date().toISOString()
          } 
        : feedback
    );
    
    setFeedbacks(updatedFeedbacks);
    setShowReplyModal(false);
    setSelectedFeedback(null);
    setReplyText('');
    toast.success('Reply sent successfully!');
  };

  const handleArchive = (feedbackId) => {
    const updatedFeedbacks = feedbacks.map(feedback =>
      feedback.id === feedbackId 
        ? { ...feedback, status: 'closed', updatedAt: new Date().toISOString() } 
        : feedback
    );
    setFeedbacks(updatedFeedbacks);
    toast.success('Feedback archived successfully!');
  };

  const handleDelete = (feedbackId) => {
    if (window.confirm('Are you sure you want to delete this feedback? This action cannot be undone.')) {
      const updatedFeedbacks = feedbacks.filter(feedback => feedback.id !== feedbackId);
      setFeedbacks(updatedFeedbacks);
      toast.success('Feedback deleted successfully!');
    }
  };

  const exportFeedbacks = () => {
    const dataStr = JSON.stringify(filteredFeedbacks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `feedbacks_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast.success('Feedbacks exported successfully!');
  };

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(opt => opt.value === status);
    return statusOption ? statusOption.color : 'gray';
  };

  const getPriorityColor = (priority) => {
    const priorityOption = priorityLevels.find(opt => opt.value === priority);
    return priorityOption ? priorityOption.color : 'gray';
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`w-4 h-4 ${
          index < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  const getStats = () => {
    const total = feedbacks.length;
    const newCount = feedbacks.filter(f => f.status === 'new').length;
    const inProgressCount = feedbacks.filter(f => f.status === 'in-progress').length;
    const resolvedCount = feedbacks.filter(f => f.status === 'resolved').length;
    const avgRating = feedbacks.reduce((sum, f) => sum + f.rating, 0) / total || 0;
    
    return { total, newCount, inProgressCount, resolvedCount, avgRating };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Feedback & Support Management</h1>
          <p className="text-gray-600">Manage customer feedback, complaints, and support requests</p>
        </div>
        <button
          onClick={exportFeedbacks}
          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
        >
          <Download className="w-4 h-4" />
          <span>Export</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Feedback</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <MessageSquare className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">New</p>
              <p className="text-2xl font-bold text-blue-600">{stats.newCount}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.inProgressCount}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-green-600">{stats.resolvedCount}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Rating</p>
              <p className="text-2xl font-bold text-purple-600">{stats.avgRating.toFixed(1)}</p>
            </div>
            <Star className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search feedback..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {typeOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="rating-desc">Highest Rating</option>
            <option value="rating-asc">Lowest Rating</option>
            <option value="priority-desc">High Priority</option>
          </select>
        </div>
      </div>

      {/* Feedback List */}
      <div className="space-y-4">
        {filteredFeedbacks.map((feedback) => (
          <div key={feedback.id} className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{feedback.subject}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${getStatusColor(feedback.status)}-100 text-${getStatusColor(feedback.status)}-800`}>
                    {feedback.status.replace('-', ' ').toUpperCase()}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${getPriorityColor(feedback.priority)}-100 text-${getPriorityColor(feedback.priority)}-800`}>
                    {feedback.priority.toUpperCase()}
                  </span>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {feedback.type.replace('-', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span>{feedback.customerName}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Mail className="w-4 h-4" />
                    <span>{feedback.customerEmail}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(feedback.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {renderStars(feedback.rating)}
                    <span>({feedback.rating}/5)</span>
                  </div>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleReply(feedback)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                  title="Reply"
                >
                  <Reply className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleArchive(feedback.id)}
                  className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                  title="Archive"
                >
                  <Archive className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(feedback.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <p className="text-gray-700 mb-4">{feedback.message}</p>
            
            {feedback.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {feedback.tags.map((tag, index) => (
                  <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
            
            {feedback.replies.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Replies ({feedback.replies.length})</h4>
                <div className="space-y-2">
                  {feedback.replies.map((reply) => (
                    <div key={reply.id} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium text-sm text-gray-900">{reply.author}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(reply.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{reply.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex justify-between items-center mt-4 pt-4 border-t">
              <div className="flex space-x-4">
                <select
                  value={feedback.status}
                  onChange={(e) => handleStatusChange(feedback.id, e.target.value)}
                  className="text-sm px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                >
                  {statusOptions.filter(opt => opt.value !== 'all').map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                <select
                  value={feedback.priority}
                  onChange={(e) => handlePriorityChange(feedback.id, e.target.value)}
                  className="text-sm px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                >
                  {priorityLevels.map(level => (
                    <option key={level.value} value={level.value}>{level.label}</option>
                  ))}
                </select>
              </div>
              <div className="text-sm text-gray-500">
                ID: {feedback.id} | Source: {feedback.source}
                {feedback.orderId && ` | Order: ${feedback.orderId}`}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredFeedbacks.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No feedback found</p>
        </div>
      )}

      {/* Reply Modal */}
      {showReplyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Reply to Feedback</h3>
              <button
                onClick={() => setShowReplyModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">{selectedFeedback?.subject}</h4>
              <p className="text-sm text-gray-600">{selectedFeedback?.message}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Reply
              </label>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Type your reply here..."
              />
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowReplyModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={submitReply}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Send Reply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackManagement;
