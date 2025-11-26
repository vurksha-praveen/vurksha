const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const MilkSubscription = require('../models/MilkSubscription');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

// Debug endpoint to check auth status
router.get('/debug', (req, res) => {
  res.json({
    status: 'success',
    message: 'Admin authentication working',
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

router.get('/dashboard', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);
router.get('/activity-logs', adminController.getActivityLogs);
router.get('/system-health', adminController.getSystemHealth);
router.post('/export-data', adminController.exportData);

// Order management
router.get('/orders', adminController.getAllOrders);
router.get('/orders/:id', adminController.getOrderById);
router.patch('/orders/:id/status', adminController.updateOrderStatus);
router.patch('/orders/:id/delivery-agent', adminController.assignDeliveryAgent);

// Inventory management (admin)
router.post('/inventory', adminController.createProduct);
router.get('/inventory', adminController.listInventory);
router.get('/inventory/:id', adminController.getProduct);
router.put('/inventory/:id', adminController.updateProduct);
router.patch('/inventory/:id/stock', adminController.updateStock);
router.delete('/inventory/:id', adminController.deactivateProduct);
router.post('/inventory/bulk-delete', adminController.bulkDeleteProducts);

// Role management
router.put('/users/:userId/role', adminController.updateUserRole);
router.patch('/users/:userId/status', adminController.toggleUserStatus);
router.get('/roles/stats', adminController.getRoleStats);

// Milk subscription management (admin)
router.get('/milk-subscriptions', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, plan, user } = req.query;

    // Build query
    const query = {};
    if (status) query.status = status;
    if (plan) query.plan = plan;
    if (user) query.user = user;

    // Get subscriptions with pagination and populate user data
    const subscriptions = await MilkSubscription.find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count
    const total = await MilkSubscription.countDocuments(query);

    // Get stats
    const stats = await MilkSubscription.aggregate([
      {
        $group: {
          _id: null,
          totalSubscriptions: { $sum: 1 },
          activeSubscriptions: {
            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
          },
          totalRevenue: { $sum: '$price' },
          avgDeliveriesCompleted: { $avg: '$deliveriesCompleted' }
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: subscriptions,
      stats: stats[0] || {
        totalSubscriptions: 0,
        activeSubscriptions: 0,
        totalRevenue: 0,
        avgDeliveriesCompleted: 0
      },
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalSubscriptions: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get milk subscriptions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch milk subscriptions'
    });
  }
});

router.get('/milk-subscriptions/:id', async (req, res) => {
  try {
    const subscription = await MilkSubscription.findById(req.params.id)
      .populate('user', 'name email phone address');

    if (!subscription) {
      return res.status(404).json({
        status: 'error',
        message: 'Milk subscription not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: subscription
    });

  } catch (error) {
    console.error('Get milk subscription error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch milk subscription'
    });
  }
});

router.patch('/milk-subscriptions/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['active', 'paused', 'cancelled', 'completed'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid status. Must be active, paused, cancelled, or completed'
      });
    }

    const subscription = await MilkSubscription.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('user', 'name email');

    if (!subscription) {
      return res.status(404).json({
        status: 'error',
        message: 'Milk subscription not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: `Milk subscription status updated to ${status}`,
      data: subscription
    });

  } catch (error) {
    console.error('Update milk subscription status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update milk subscription status'
    });
  }
});

router.put('/milk-subscriptions/:id/delivery', async (req, res) => {
  try {
    const { deliveriesCompleted, nextDeliveryDate } = req.body;

    const updateData = {};
    if (deliveriesCompleted !== undefined) {
      updateData.deliveriesCompleted = deliveriesCompleted;
      // Auto-calculate remaining deliveries
      const subscription = await MilkSubscription.findById(req.params.id);
      if (subscription) {
        updateData.deliveriesRemaining = subscription.duration - deliveriesCompleted;
      }
    }
    if (nextDeliveryDate) {
      updateData.nextDeliveryDate = new Date(nextDeliveryDate);
    }

    const subscription = await MilkSubscription.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'name email');

    if (!subscription) {
      return res.status(404).json({
        status: 'error',
        message: 'Milk subscription not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Delivery information updated successfully',
      data: subscription
    });

  } catch (error) {
    console.error('Update delivery info error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update delivery information'
    });
  }
});

module.exports = router;
