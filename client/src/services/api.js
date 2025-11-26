// client/src/services/api.js
import axios from 'axios';

// ✅ Fix for React proxy: Use /api as baseURL so proxy handles routing
// The proxy setting in package.json will forward /api/* to backend
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    'Accept': 'application/json',
  },
  withCredentials: false, // disable cookies; using tokens instead
  timeout: 20000, // 20s timeout
});

// 🔐 Request Interceptor: Automatically attach JWT if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 🔁 Response Interceptor: Handle token expiry and auto-refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          console.warn('⚠️ No refresh token found, redirecting to login.');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        // ✅ Use api.post (no double /api) instead of axios.post(API_BASE_URL/api/...)
        const response = await api.post('/auth/refresh-token', { refreshToken });

        const { token } = response.data;
        localStorage.setItem('token', token);

        // Retry the original request
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error('❌ Token refresh failed:', refreshError);
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // Log all other errors for debugging
    console.error('❌ API Error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
      url: error.config?.url,
    });

    return Promise.reject(error);
  }
);

// 🔧 Admin API Functions
export const adminAPI = {
  // User Management
  getAllUsers: (params) => api.get('/admin/users', { params }),
  getUserById: (userId) => api.get(`/admin/users/${userId}`),
  updateUser: (userId, data) => api.put(`/admin/users/${userId}`, data),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),

  // Role Management
  updateUserRole: (userId, role) => api.put(`/admin/users/${userId}/role`, { role }),
  toggleUserStatus: (userId) => api.patch(`/admin/users/${userId}/status`),
  getRoleStats: () => api.get('/admin/roles/stats'),

  // Dashboard
  getDashboardStats: () => api.get('/admin/dashboard'),

  // Activity Logs
  getActivityLogs: (params) => api.get('/admin/activity-logs', { params }),

  // System Health
  getSystemHealth: () => api.get('/admin/system-health'),

  // Export Data
  exportData: (data) => api.post('/admin/export-data', data),

  // Inventory Management
  createProduct: (data) => api.post('/admin/inventory', data),
  listInventory: (params) => api.get('/admin/inventory', { params }),
  getProduct: (id) => api.get(`/admin/inventory/${id}`),
  updateProduct: (id, data) => api.put(`/admin/inventory/${id}`, data),
  updateStock: (id, data) => api.patch(`/admin/inventory/${id}/stock`, data),
  deactivateProduct: (id) => api.delete(`/admin/inventory/${id}`),
  bulkDeleteProducts: (ids) => api.post('/admin/inventory/bulk-delete', { ids }),

  // Order Management
  getAllOrders: (params) => api.get('/admin/orders', { params }),
  getOrderById: (orderId) => api.get(`/admin/orders/${orderId}`),
  updateOrderStatus: (orderId, status) => api.patch(`/admin/orders/${orderId}/status`, { status }),
  assignDeliveryAgent: (orderId, agentId) => api.patch(`/admin/orders/${orderId}/delivery-agent`, { agentId }),

  // Milk Subscription Management
  getAllMilkSubscriptions: (params) => api.get('/admin/milk-subscriptions', { params }),
  getMilkSubscriptionById: (subscriptionId) => api.get(`/admin/milk-subscriptions/${subscriptionId}`),
  updateMilkSubscriptionStatus: (subscriptionId, status) => api.patch(`/admin/milk-subscriptions/${subscriptionId}/status`, { status }),
  updateMilkSubscriptionDelivery: (subscriptionId, data) => api.put(`/admin/milk-subscriptions/${subscriptionId}/delivery`, data),

  // Debug
  debug: () => api.get('/admin/debug'),
};

export default api;
