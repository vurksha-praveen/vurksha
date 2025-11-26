const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

class RealTimeDashboardService {
  constructor(io) {
    this.io = io;
    this.updateInterval = null;
    this.isRunning = false;
    this.lastStats = null;
  }

  start() {
    if (this.isRunning) return;

    console.log('🚀 Starting Real-Time Dashboard Service...');
    this.isRunning = true;

    // Send initial data
    this.sendDashboardUpdate();

    // Set up periodic updates every 30 seconds
    this.updateInterval = setInterval(() => {
      this.sendDashboardUpdate();
    }, 30000);

    // Set up real-time listeners for immediate updates
    this.setupRealTimeListeners();
  }

  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.isRunning = false;
    console.log('🛑 Real-Time Dashboard Service stopped');
  }

  async setupRealTimeListeners() {
    // Listen for order changes
    const orderChangeStream = Order.watch();
    orderChangeStream.on('change', async (change) => {
      console.log('📦 Order change detected:', change.operationType);
      await this.sendDashboardUpdate();
      this.sendNotification({
        type: 'order_update',
        message: `Order ${change.documentKey._id} was ${change.operationType}d`,
        data: change
      });
    });

    // Listen for product changes
    const productChangeStream = Product.watch();
    productChangeStream.on('change', async (change) => {
      console.log('📦 Product change detected:', change.operationType);
      await this.sendDashboardUpdate();

      if (change.operationType === 'update' || change.operationType === 'replace') {
        // Check if stock went low
        const updatedProduct = await Product.findById(change.documentKey._id);
        if (updatedProduct && updatedProduct.stock <= 10) {
          this.sendNotification({
            type: 'low_stock',
            message: `${updatedProduct.name} is low on stock (${updatedProduct.stock} remaining)`,
            data: { product: updatedProduct }
          });
        }
      }
    });

    // Listen for user changes
    const userChangeStream = User.watch();
    userChangeStream.on('change', async (change) => {
      console.log('👤 User change detected:', change.operationType);
      if (change.operationType === 'insert') {
        await this.sendDashboardUpdate();
        this.sendNotification({
          type: 'new_user',
          message: 'A new user has registered',
          data: change.fullDocument
        });
      }
    });
  }

  async sendDashboardUpdate() {
    try {
      const stats = await this.getDashboardStats();
      const recentActivity = await this.getRecentActivity();
      const alerts = await this.getAlerts();

      // Only send if data has changed
      const currentData = { stats, recentActivity, alerts };
      if (JSON.stringify(currentData) !== JSON.stringify(this.lastStats)) {
        this.io.to('admin-dashboard').emit('dashboard-update', currentData);
        this.lastStats = currentData;
        console.log('📊 Dashboard update sent to admin clients');
      }
    } catch (error) {
      console.error('Error sending dashboard update:', error);
    }
  }

  sendNotification(notification) {
    this.io.to('admin-dashboard').emit('notification', {
      id: Date.now(),
      timestamp: new Date(),
      ...notification
    });
  }

  async getDashboardStats() {
    try {
      // Revenue stats
      const totalRevenueResult = await Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]);
      const totalRevenue = totalRevenueResult[0]?.total || 0;

      // Today's revenue
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayRevenueResult = await Order.aggregate([
        {
          $match: {
            status: { $ne: 'cancelled' },
            createdAt: { $gte: today, $lt: tomorrow }
          }
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]);
      const dailySales = todayRevenueResult[0]?.total || 0;

      // Order stats
      const totalOrders = await Order.countDocuments({ status: { $ne: 'cancelled' } });
      const pendingOrders = await Order.countDocuments({ status: 'pending' });

      // User stats
      const totalUsers = await User.countDocuments();

      // Product stats
      const totalProducts = await Product.countDocuments({ isActive: true });
      const lowStockItems = await Product.countDocuments({
        isActive: true,
        stock: { $lte: 10, $gt: 0 }
      });

      // Monthly growth calculation (comparing with last month)
      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      const thisMonth = new Date();

      const lastMonthRevenueResult = await Order.aggregate([
        {
          $match: {
            status: { $ne: 'cancelled' },
            createdAt: { $gte: lastMonth, $lt: thisMonth }
          }
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]);

      const thisMonthRevenueResult = await Order.aggregate([
        {
          $match: {
            status: { $ne: 'cancelled' },
            createdAt: { $gte: thisMonth }
          }
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]);

      const lastMonthRevenue = lastMonthRevenueResult[0]?.total || 0;
      const thisMonthRevenue = thisMonthRevenueResult[0]?.total || 0;
      const monthlyGrowth = lastMonthRevenue > 0 ?
        ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0;

      return {
        totalRevenue,
        totalOrders,
        totalUsers,
        totalProducts,
        pendingOrders,
        lowStockItems,
        monthlyGrowth: Math.round(monthlyGrowth * 100) / 100,
        dailySales
      };
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      return {
        totalRevenue: 0,
        totalOrders: 0,
        totalUsers: 0,
        totalProducts: 0,
        pendingOrders: 0,
        lowStockItems: 0,
        monthlyGrowth: 0,
        dailySales: 0
      };
    }
  }

  async getRecentActivity() {
    try {
      // Recent orders
      const recentOrders = await Order.find()
        .populate('user', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .select('orderId totalAmount status createdAt user');

      // Recent user registrations
      const recentUsers = await User.find()
        .sort({ createdAt: -1 })
        .limit(3)
        .select('name email createdAt');

      return {
        orders: recentOrders.map(order => ({
          id: order._id,
          orderId: order.orderId,
          customer: order.user?.name || 'Unknown',
          amount: order.totalAmount,
          status: order.status,
          date: order.createdAt
        })),
        users: recentUsers.map(user => ({
          id: user._id,
          name: user.name,
          email: user.email,
          date: user.createdAt
        }))
      };
    } catch (error) {
      console.error('Error getting recent activity:', error);
      return { orders: [], users: [] };
    }
  }

  async getAlerts() {
    try {
      const alerts = [];

      // Low stock alerts
      const lowStockProducts = await Product.find({
        isActive: true,
        stock: { $lte: 10, $gt: 0 }
      }).limit(5).select('name stock unitType');

      lowStockProducts.forEach(product => {
        alerts.push({
          type: 'warning',
          message: `${product.name} is running low (${product.stock} ${product.unitType} remaining)`,
          action: 'Restock',
          data: product._id
        });
      });

      // Out of stock alerts
      const outOfStockProducts = await Product.find({
        isActive: true,
        stock: 0
      }).limit(3).select('name');

      outOfStockProducts.forEach(product => {
        alerts.push({
          type: 'error',
          message: `${product.name} is out of stock`,
          action: 'Restock Urgently',
          data: product._id
        });
      });

      // Pending orders alert
      const pendingOrdersCount = await Order.countDocuments({ status: 'pending' });
      if (pendingOrdersCount > 10) {
        alerts.push({
          type: 'info',
          message: `${pendingOrdersCount} orders are pending processing`,
          action: 'Process Orders',
          data: 'pending-orders'
        });
      }

      return alerts;
    } catch (error) {
      console.error('Error getting alerts:', error);
      return [];
    }
  }

  // Method to manually trigger dashboard update (for admin actions)
  async triggerUpdate() {
    await this.sendDashboardUpdate();
  }

  // Method to broadcast custom notifications
  broadcastNotification(notification) {
    this.sendNotification(notification);
  }
}

module.exports = RealTimeDashboardService;
