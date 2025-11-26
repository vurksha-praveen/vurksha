import React, { useState } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import RealTimeDashboard from './RealTimeDashboard';
import ProductManagement from './ProductManagement';
import OrdersManagement from './OrdersManagement';
import UserManagement from './UserManagement';
import CategoryManagement from './CategoryManagement';
import InventoryManagement from './InventoryManagement';
import OffersManagement from './OffersManagement';
import AnalyticsReports from './AnalyticsReports';
import NotificationsManagement from './NotificationsManagement';
import ComboManagement from './ComboManagement';
import DeliveryLogistics from './DeliveryLogistics';
import BannerManagement from './BannerManagement';
import FeedbackManagement from './FeedbackManagement';
import AdminRoles from './AdminRoles';
import MilkSubscriptionManagement from './MilkSubscriptionManagement';
import AdminProtectedRoute from '../../components/admin/AdminProtectedRoute';
import AdminErrorBoundary from '../../components/admin/AdminErrorBoundary';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Tag, 
  Truck, 
  CreditCard, 
  BarChart3, 
  Bell, 
  MessageSquare, 
  Settings, 
  LogOut,
  Menu,
  X,
  Boxes,
  Gift,
  Image,
  UserCheck,
  Milk
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { toast } from 'react-hot-toast';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const menuItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/admin',
      color: 'text-blue-600'
    },
    {
      title: 'Product Management',
      icon: Package,
      path: '/admin/products',
      color: 'text-green-600'
    },
    {
      title: 'Category Management',
      icon: Boxes,
      path: '/admin/categories',
      color: 'text-purple-600'
    },
    {
      title: 'Order Management',
      icon: ShoppingCart,
      path: '/admin/orders',
      color: 'text-orange-600'
    },
    {
      title: 'Milk Subscriptions',
      icon: Milk,
      path: '/admin/subscriptions',
      color: 'text-blue-600'
    },
    {
      title: 'User Management',
      icon: Users,
      path: '/admin/users',
      color: 'text-indigo-600'
    },
    {
      title: 'Inventory Management',
      icon: Boxes,
      path: '/admin/inventory',
      color: 'text-yellow-600'
    },
    {
      title: 'Offers & Discounts',
      icon: Tag,
      path: '/admin/offers',
      color: 'text-red-600'
    },
    {
      title: 'Combo Management',
      icon: Gift,
      path: '/admin/combos',
      color: 'text-pink-600'
    },
    {
      title: 'Delivery & Logistics',
      icon: Truck,
      path: '/admin/delivery',
      color: 'text-cyan-600'
    },
    {
      title: 'Payments & Refunds',
      icon: CreditCard,
      path: '/admin/payments',
      color: 'text-emerald-600'
    },
    {
      title: 'Banners & Offers',
      icon: Image,
      path: '/admin/banners',
      color: 'text-violet-600'
    },
    {
      title: 'Analytics & Reports',
      icon: BarChart3,
      path: '/admin/analytics',
      color: 'text-teal-600'
    },
    {
      title: 'Notifications',
      icon: Bell,
      path: '/admin/notifications',
      color: 'text-amber-600'
    },
    {
      title: 'Feedback & Support',
      icon: MessageSquare,
      path: '/admin/support',
      color: 'text-rose-600'
    },
    {
      title: 'Admin Roles',
      icon: UserCheck,
      path: '/admin/roles',
      color: 'text-slate-600'
    }
  ];

  const handleLogout = () => {
    toast.success('Logged out successfully');
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <AdminProtectedRoute requiredRole="admin">
      <AdminErrorBoundary user={user}>
        <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white shadow-lg transition-all duration-300 flex flex-col`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <div className="flex items-center space-x-2">
                <img 
                  src="/images/logo/logo-square.png" 
                  alt="VURKSHA" 
                  className="w-8 h-8 object-cover rounded"
                  onError={(e) => { e.currentTarget.src = '/images/logo.jpg'; }}
                />
                <div>
                  <h2 className="text-lg font-bold text-gray-900">VURKSHA</h2>
                  <p className="text-xs text-gray-500">Admin Panel</p>
                </div>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 group ${
                  active
                    ? 'bg-green-50 text-green-700 border-r-2 border-green-500'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-green-600' : item.color} group-hover:scale-110 transition-transform`} />
                {sidebarOpen && (
                  <span className="font-medium">{item.title}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-gray-200">
          {sidebarOpen && (
            <div className="mb-3">
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 w-full px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {menuItems.find(item => isActive(item.path))?.title || 'Admin Panel'}
              </h1>
              <p className="text-sm text-gray-600">Manage your VURKSHA platform</p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Quick Actions */}
              <Link
                to="/"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                View Website
              </Link>
              
              {/* Notifications */}
              <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  3
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">
          <Routes>
            <Route index element={<RealTimeDashboard />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="orders" element={<OrdersManagement />} />
            <Route path="subscriptions" element={<MilkSubscriptionManagement />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="inventory" element={<InventoryManagement />} />
            <Route path="offers" element={<OffersManagement />} />
            <Route path="combos" element={<ComboManagement />} />
            <Route path="delivery" element={<DeliveryLogistics />} />
            <Route path="payments" element={<div className="text-center p-12"><h2 className="text-2xl font-bold text-gray-900">Payments & Refunds</h2><p className="text-gray-600 mt-2">Coming Soon...</p></div>} />
            <Route path="banners" element={<BannerManagement />} />
            <Route path="analytics" element={<AnalyticsReports />} />
            <Route path="notifications" element={<NotificationsManagement />} />
            <Route path="support" element={<FeedbackManagement />} />
            <Route path="roles" element={<AdminRoles />} />
          </Routes>
        </main>
      </div>
    </div>
      </AdminErrorBoundary>
    </AdminProtectedRoute>
  );
};

export default AdminLayout;
