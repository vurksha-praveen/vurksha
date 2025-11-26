import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Package,
  ShoppingCart,
  IndianRupee,
  AlertTriangle,
  Eye,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Clock,
  Bell,
  RefreshCw,
  Zap,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const RealTimeDashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalProducts: 0,
    pendingOrders: 0,
    lowStockItems: 0,
    monthlyGrowth: 0,
    dailySales: 0
  });

  const [recentActivity, setRecentActivity] = useState({
    orders: [],
    users: []
  });

  const [alerts, setAlerts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Chart data states
  const [revenueChartData, setRevenueChartData] = useState({
    labels: [],
    datasets: []
  });

  const [categoryChartData, setCategoryChartData] = useState({
    labels: [],
    datasets: []
  });

  const [orderStatusData, setOrderStatusData] = useState({
    labels: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    datasets: [{
      data: [0, 0, 0, 0, 0],
      backgroundColor: ['#fbbf24', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'],
    }]
  });

  useEffect(() => {
    initializeSocket();
    generateChartData();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  const initializeSocket = () => {
    const socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
      transports: ['websocket', 'polling']
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('🔌 Connected to real-time dashboard');
      setIsConnected(true);
      socket.emit('join-admin-dashboard');
    });

    socket.on('disconnect', () => {
      console.log('❌ Disconnected from real-time dashboard');
      setIsConnected(false);
      // Attempt to reconnect after 5 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        initializeSocket();
      }, 5000);
    });

    socket.on('dashboard-update', (data) => {
      console.log('📊 Dashboard update received:', data);
      setStats(data.stats);
      setRecentActivity(data.recentActivity);
      setAlerts(data.alerts);
      setLastUpdate(new Date());
      updateCharts(data.stats);
    });

    socket.on('notification', (notification) => {
      console.log('🔔 Notification received:', notification);
      setNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10 notifications
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });
  };

  const generateChartData = () => {
    // Generate sample chart data (in real app, this would come from API)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const revenueData = [45000, 52000, 48000, 61000, 55000, 67000];
    const categories = ['Vegetables', 'Fruits', 'Dairy', 'Grains', 'Others'];
    const categorySales = [35, 25, 20, 12, 8];

    setRevenueChartData({
      labels: months,
      datasets: [{
        label: 'Revenue (₹)',
        data: revenueData,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
      }]
    });

    setCategoryChartData({
      labels: categories,
      datasets: [{
        label: 'Sales by Category',
        data: categorySales,
        backgroundColor: [
          '#10b981',
          '#f59e0b',
          '#3b82f6',
          '#8b5cf6',
          '#ef4444'
        ],
        borderWidth: 1,
      }]
    });
  };

  const updateCharts = (newStats) => {
    // Update order status chart with real data
    setOrderStatusData(prev => ({
      ...prev,
      datasets: [{
        ...prev.datasets[0],
        data: [
          newStats.pendingOrders || 0,
          Math.floor(newStats.totalOrders * 0.1) || 0, // Processing (estimate)
          Math.floor(newStats.totalOrders * 0.3) || 0, // Shipped (estimate)
          Math.floor(newStats.totalOrders * 0.55) || 0, // Delivered (estimate)
          Math.floor(newStats.totalOrders * 0.05) || 0, // Cancelled (estimate)
        ]
      }]
    }));
  };

  const StatCard = ({ title, value, change, icon: Icon, color, prefix = '' }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all hover:scale-105 relative overflow-hidden">
      {/* Real-time indicator */}
      <div className={`absolute top-4 right-4 w-3 h-3 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>

      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {prefix}{typeof value === 'number' ? value.toLocaleString('en-IN') : value}
          </p>
          {change !== undefined && (
            <div className="flex items-center mt-2">
              {change > 0 ? (
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              ) : change < 0 ? (
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
              ) : (
                <Activity className="w-4 h-4 text-gray-500 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                change > 0 ? 'text-green-600' :
                change < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {change === 0 ? 'No change' : `${Math.abs(change)}% from last month`}
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'shipped': return 'bg-blue-100 text-blue-800';
      case 'packed':
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'pending': return 'bg-orange-100 text-orange-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'error': return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'success': return <CheckCircle className="w-5 h-5 text-green-600" />;
      default: return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const dismissNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const refreshDashboard = () => {
    if (socketRef.current && isConnected) {
      // Trigger manual dashboard update
      socketRef.current.emit('admin-action', { type: 'refresh-dashboard' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Connection Status & Header */}
      <div className="flex items-center justify-between">
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 text-white flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">Real-Time Admin Dashboard</h1>
              <p className="text-green-100">Monitor your platform with live updates and instant notifications</p>
              <div className="flex items-center mt-3 text-sm">
                <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}></div>
                <span>{isConnected ? 'Live' : 'Connecting...'}</span>
                <span className="mx-2">•</span>
                <span>Last updated: {lastUpdate.toLocaleTimeString()}</span>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={refreshDashboard}
                className="flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                disabled={!isConnected}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isConnected ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Revenue"
          value={stats.totalRevenue}
          change={stats.monthlyGrowth}
          icon={IndianRupee}
          color="bg-green-500"
          prefix="₹"
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          change={8.2}
          icon={ShoppingCart}
          color="bg-blue-500"
        />
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          change={15.3}
          icon={Users}
          color="bg-purple-500"
        />
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          change={5.1}
          icon={Package}
          color="bg-orange-500"
        />
      </div>

      {/* Real-time Notifications */}
      {notifications.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Bell className="w-5 h-5 mr-2 text-blue-600" />
              Live Notifications
            </h3>
            <button
              onClick={() => setNotifications([])}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear All
            </button>
          </div>
          <div className="space-y-3 max-h-40 overflow-y-auto">
            {notifications.map((notification) => (
              <div key={notification.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-0.5">
                    {getAlertIcon(notification.type)}
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="text-sm font-medium text-gray-900">{notification.message}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(notification.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => dismissNotification(notification.id)}
                  className="flex-shrink-0 text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-600" />
            Live Stats
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center">
                <Clock className="w-5 h-5 text-orange-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">Pending Orders</span>
              </div>
              <span className="text-lg font-bold text-orange-600">{stats.pendingOrders}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-red-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">Low Stock Items</span>
              </div>
              <span className="text-lg font-bold text-red-600">{stats.lowStockItems}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <Activity className="w-5 h-5 text-green-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">Today's Sales</span>
              </div>
              <span className="text-lg font-bold text-green-600">₹{stats.dailySales.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
            <Activity className={`w-4 h-4 ${isConnected ? 'text-green-500 animate-pulse' : 'text-gray-400'}`} />
          </div>
          <div className="space-y-3">
            {recentActivity.orders.length > 0 ? recentActivity.orders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{order.orderId}</p>
                  <p className="text-xs text-gray-600">{order.customer}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">₹{order.amount}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            )) : (
              <div className="text-center py-4 text-gray-500">
                <Package className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No recent orders</p>
              </div>
            )}
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">System Alerts</h3>
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <div className="space-y-3">
            {alerts.length > 0 ? alerts.map((alert, index) => (
              <div key={index} className="flex items-start justify-between p-3 bg-red-50 rounded-lg">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-0.5 mr-3">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{alert.message}</p>
                    <button className="text-xs text-red-600 hover:text-red-700 mt-1 font-medium">
                      {alert.action}
                    </button>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-4 text-gray-500">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-300" />
                <p className="text-sm">All systems normal</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Revenue Trend</h3>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <div className="h-64">
            <Line
              data={revenueChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (context) => `₹${context.parsed.y.toLocaleString('en-IN')}`
                    }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (value) => `₹${value.toLocaleString('en-IN')}`
                    }
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Order Status</h3>
            <PieChart className="w-5 h-5 text-blue-500" />
          </div>
          <div className="h-64 flex items-center justify-center">
            <Doughnut
              data={orderStatusData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { padding: 20, usePointStyle: true }
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Category Performance */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Category Performance</h3>
          <BarChart3 className="w-5 h-5 text-purple-500" />
        </div>
        <div className="h-64">
          <Bar
            data={categoryChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false }
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    callback: (value) => `${value}%`
                  }
                }
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default RealTimeDashboard;
