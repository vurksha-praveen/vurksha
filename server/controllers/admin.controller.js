const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Farmer = require('../models/Farmer');
const ActivityLog = require('../models/ActivityLog');
const MilkSubscription = require('../models/MilkSubscription');
const mongoose = require('mongoose');

exports.getDashboardStats = async (req, res, next) => {
  try {
    // Revenue stats
    const totalRevenueResult = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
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
      { $group: { _id: null, total: { $sum: '$total' } } }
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

    // Monthly growth calculation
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
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    const thisMonthRevenueResult = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: thisMonth }
        }
      },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    const lastMonthRevenue = lastMonthRevenueResult[0]?.total || 0;
    const thisMonthRevenue = thisMonthRevenueResult[0]?.total || 0;
    const monthlyGrowth = lastMonthRevenue > 0 ?
      ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0;

    // Recent activity
    const recentOrders = await Order.find()
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('orderId totalAmount status createdAt user');

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .select('name email createdAt');

    // Alerts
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
    if (pendingOrders > 10) {
      alerts.push({
        type: 'info',
        message: `${pendingOrders} orders are pending processing`,
        action: 'Process Orders',
        data: 'pending-orders'
      });
    }

    // Get milk subscription stats
    const milkStats = await MilkSubscription.aggregate([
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

    const milkSubscriptionStats = milkStats[0] || {
      totalSubscriptions: 0,
      activeSubscriptions: 0,
      totalRevenue: 0,
      avgDeliveriesCompleted: 0
    };

    // Milk subscription alerts
    if (milkSubscriptionStats.totalSubscriptions > 0) {
      if (milkSubscriptionStats.activeSubscriptions < milkSubscriptionStats.totalSubscriptions * 0.8) {
        alerts.push({
          type: 'warning',
          message: `${milkSubscriptionStats.totalSubscriptions - milkSubscriptionStats.activeSubscriptions} milk subscriptions are inactive`,
          action: 'Review Subscriptions',
          data: 'milk-subscriptions'
        });
      }
    }

    res.status(200).json({
      status: 'success',
      data: {
        stats: {
          totalRevenue,
          totalOrders,
          totalUsers,
          totalProducts,
          pendingOrders,
          lowStockItems,
          monthlyGrowth: Math.round(monthlyGrowth * 100) / 100,
          dailySales,
          milkSubscriptions: {
            total: milkSubscriptionStats.totalSubscriptions,
            active: milkSubscriptionStats.activeSubscriptions,
            revenue: milkSubscriptionStats.totalRevenue,
            avgDeliveriesCompleted: Math.round(milkSubscriptionStats.avgDeliveriesCompleted || 0)
          }
        },
        recentActivity: {
          orders: recentOrders.map(order => ({
            id: order._id,
            orderId: order.orderId,
            customer: order.user?.name || 'Unknown',
            amount: order.total,
            status: order.status,
            date: order.createdAt
          })),
          users: recentUsers.map(user => ({
            id: user._id,
            name: user.name,
            email: user.email,
            date: user.createdAt
          }))
        },
        alerts
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const query = role ? { role } : {};
    
    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const count = await User.countDocuments(query);
    
    res.status(200).json({
      status: 'success',
      data: users,
      pagination: { page: Number(page), pages: Math.ceil(count / limit), total: count }
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }
    res.status(200).json({ status: 'success', message: 'User deactivated' });
  } catch (error) {
    next(error);
  }
};

exports.getActivityLogs = async (req, res, next) => {
  try {
    const { category, page = 1, limit = 50 } = req.query;
    const query = category ? { category } : {};
    
    const logs = await ActivityLog.find(query)
      .populate('user', 'name email')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const count = await ActivityLog.countDocuments(query);
    
    res.status(200).json({
      status: 'success',
      data: logs,
      pagination: { page: Number(page), pages: Math.ceil(count / limit), total: count }
    });
  } catch (error) {
    next(error);
  }
};

exports.getSystemHealth = async (req, res, next) => {
  try {
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    const uptime = process.uptime();
    const memoryUsage = process.memoryUsage();
    
    res.status(200).json({
      status: 'success',
      data: {
        database: dbStatus,
        uptime: Math.floor(uptime),
        memory: {
          used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
          total: Math.round(memoryUsage.heapTotal / 1024 / 1024)
        },
        timestamp: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.exportData = async (req, res, next) => {
  try {
    const { type, startDate, endDate } = req.body;
    
    let data;
    if (type === 'orders') {
      data = await Order.find({
        createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) }
      }).populate('user', 'name email');
    } else if (type === 'products') {
      data = await Product.find();
    } else if (type === 'users') {
      data = await User.find().select('-password');
    }
    
    res.status(200).json({ status: 'success', data });
  } catch (error) {
    next(error);
  }
};

// -------------------------
// Inventory / Products (Admin)
// -------------------------

// Create a new product
exports.createProduct = async (req, res, next) => {
  try {
    console.log('📦 Incoming Product Payload:', JSON.stringify(req.body, null, 2));

    const payload = req.body;

    // Enhanced validation with detailed error messages
    const errors = [];

    if (!payload.name || typeof payload.name !== 'string' || payload.name.trim().length === 0) {
      errors.push('Product name is required and must be a non-empty string');
    }

    if (!payload.description || typeof payload.description !== 'string' || payload.description.trim().length === 0) {
      errors.push('Product description is required and must be a non-empty string');
    }

    if (payload.basePrice == null || isNaN(payload.basePrice) || payload.basePrice < 0) {
      errors.push('Base price is required and must be a valid positive number');
    }

    if (!payload.category || typeof payload.category !== 'string') {
      errors.push('Category is required');
    }

    if (payload.stock == null || isNaN(payload.stock) || payload.stock < 0) {
      errors.push('Stock is required and must be a valid non-negative number');
    }

    if (!payload.farmer) {
      // Try to get a default farmer if none specified
      try {
        const defaultFarmers = await Farmer.find({ isVerified: true, isActive: true }).limit(1);
        if (defaultFarmers.length > 0) {
          payload.farmer = defaultFarmers[0]._id;
          console.log('📋 Using default farmer:', defaultFarmers[0]._id);
        } else {
          errors.push('No verified farmers available. Please add a farmer first.');
        }
      } catch (farmerError) {
        console.error('Error fetching default farmer:', farmerError);
        errors.push('Unable to assign farmer. Please try again.');
      }
    } else if (typeof payload.farmer === 'string' && payload.farmer.length > 0) {
      // If farmer is a string, try to find matching farmer by name or create default
      try {
        const existingFarmer = await Farmer.findOne({
          $or: [
            { farmName: payload.farmer },
            { farmName: new RegExp(payload.farmer, 'i') }
          ],
          isVerified: true,
          isActive: true
        });

        if (existingFarmer) {
          payload.farmer = existingFarmer._id;
          console.log('📋 Found existing farmer by name:', existingFarmer._id);
        } else {
          // Create a temporary farmer record
          const tempFarmer = new Farmer({
            user: req.user ? req.user._id : null,
            farmName: payload.farmer,
            isVerified: false,
            verificationStatus: 'pending',
            isActive: true
          });
          await tempFarmer.save();
          payload.farmer = tempFarmer._id;
          console.log('📋 Created temporary farmer:', tempFarmer._id);
        }
      } catch (farmerError) {
        console.error('Error processing farmer string:', farmerError);
        errors.push('Invalid farmer information provided');
      }
    }

    if (errors.length > 0) {
      console.log('❌ Validation errors:', errors);
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors
      });
    }

    // Transform payload to match Product schema
    const productData = {
      name: payload.name.trim(),
      description: payload.description.trim(),
      category: payload.category,
      subcategory: payload.subcategory || '',
      basePrice: Number(payload.basePrice),
      stock: Number(payload.stock) || 0,
      unit: payload.unit || 'kg',
      farmer: payload.farmer,
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      isOrganic: payload.isOrganic || false,
      isActive: payload.isActive !== false,
      isFeatured: payload.isFeatured || false,
      variants: Array.isArray(payload.variants) ? payload.variants : [],
      images: payload.image ? [{ url: payload.image, publicId: 'manual_upload' }] : []
    };

    console.log('🔄 Creating product with data:', JSON.stringify(productData, null, 2));

    const product = new Product(productData);
    await product.save();

    console.log('✅ Product created successfully:', product._id);

    // Log activity
    if (req.user) {
      await ActivityLog.create({
        user: req.user._id,
        action: 'create_product',
        category: 'product',
        description: `Created new product: ${product.name}`,
        metadata: { product: product._id }
      });
    }

    res.status(201).json({ status: 'success', data: product });
  } catch (error) {
    console.error('❌ Product creation error:', error);
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// List products (with pagination and filters)
exports.listInventory = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit,
      q,
      category,
      isActive
    } = req.query;

    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const normalizedLimitRaw = limit === 'all' ? null : parseInt(limit, 10);
    const normalizedLimit = Number.isFinite(normalizedLimitRaw) && normalizedLimitRaw > 0 ? normalizedLimitRaw : null;

    const query = {};
    if (q) query.$text = { $search: q };
    if (category && category !== 'all') query.category = category;
    if (typeof isActive !== 'undefined' && isActive !== 'all') {
      query.isActive = isActive === true || isActive === 'true';
    }

    let productQuery = Product.find(query).sort('-createdAt');

    if (normalizedLimit) {
      productQuery = productQuery
        .skip((parsedPage - 1) * normalizedLimit)
        .limit(normalizedLimit);
    }

    const [products, total] = await Promise.all([
      productQuery.exec(),
      Product.countDocuments(query)
    ]);

    const response = {
      success: true,
      status: 'success',
      products,
      total,
      currentPage: normalizedLimit ? parsedPage : 1,
      itemsPerPage: normalizedLimit || total,
      totalPages: normalizedLimit ? Math.ceil(total / normalizedLimit) : 1
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

// Get product by id
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ status: 'error', message: 'Product not found' });
    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    next(error);
  }
};

// Update product
exports.updateProduct = async (req, res, next) => {
  try {
    const updates = req.body;
    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!product) return res.status(404).json({ status: 'error', message: 'Product not found' });

    if (req.user) {
      await ActivityLog.create({ 
        user: req.user._id, 
        action: 'update_product', 
        category: 'product',
        description: `Updated product: ${product.name}`,
        metadata: { product: product._id } 
      });
    }

    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    next(error);
  }
};

// Update stock quantity (partial)
exports.updateStock = async (req, res, next) => {
  try {
    const { stock, variants } = req.body;
    const update = {};
    if (typeof stock !== 'undefined') update.stock = stock;
    if (variants) update.variants = variants;

    const product = await Product.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!product) return res.status(404).json({ status: 'error', message: 'Product not found' });

    if (req.user) {
      await ActivityLog.create({ 
        user: req.user._id, 
        action: 'update_stock', 
        category: 'product',
        description: `Updated stock for product: ${product.name}`,
        metadata: { product: product._id, stock: update.stock } 
      });
    }

    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    next(error);
  }
};

// Soft-delete / deactivate product
exports.deactivateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ status: 'error', message: 'Product not found' });

    if (req.user) {
      await ActivityLog.create({ 
        user: req.user._id, 
        action: 'deactivate_product', 
        category: 'product',
        description: `Deactivated product: ${product.name}`,
        metadata: { product: product._id } 
      });
    }

    res.status(200).json({ status: 'success', message: 'Product deactivated', data: product });
  } catch (error) {
    next(error);
  }
};

// Bulk delete products (soft-delete)
exports.bulkDeleteProducts = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ status: 'error', message: 'No product ids provided' });
    }

    const objectIds = ids.map(id => id);
    const result = await Product.updateMany({ _id: { $in: objectIds } }, { $set: { isActive: false } });

    if (req.user) {
      await ActivityLog.create({ 
        user: req.user._id, 
        action: 'bulk_delete_products', 
        category: 'product',
        description: `Bulk deleted ${result.nModified || result.modifiedCount} products`,
        metadata: { count: result.nModified || result.modifiedCount, ids } 
      });
    }

    res.status(200).json({ status: 'success', message: 'Products deactivated', data: { modifiedCount: result.nModified || result.modifiedCount } });
  } catch (error) {
    next(error);
  }
};

// ------------------------
// Order Management (Admin)
// ------------------------

// Get all orders (with pagination and filters)
exports.getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, paymentStatus, q } = req.query;
    const query = {};

    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (q) {
      query.$or = [
        { orderNumber: new RegExp(q, 'i') },
        { 'user.name': new RegExp(q, 'i') },
        { 'user.email': new RegExp(q, 'i') }
      ];
    }

    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Order.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: orders,
      pagination: {
        page: Number(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get single order by ID
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name images')
      .populate('deliveryAgent', 'name phone');

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    res.status(200).json({ status: 'success', data: order });
  } catch (error) {
    next(error);
  }
};

// Update order status
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'];

    // Normalize incoming status to be more forgiving (accept 'Out For Delivery', 'Out for delivery', etc.)
    const rawStatus = typeof status === 'string' ? status : '';
    const normalized = rawStatus.trim().toLowerCase().replace(/\s+/g, '_');

    console.log('🔄 updateOrderStatus called for:', req.params.id, 'rawStatus:', rawStatus, 'normalized:', normalized);

    if (!normalized || !validStatuses.includes(normalized)) {
      return res.status(400).json({
        status: 'error',
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
        received: rawStatus,
        normalized
      });
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    const oldStatus = order.status;
    order.status = normalized;

    // Add to status history
    order.statusHistory.push({
      status: normalized,
      note: `Status updated by admin from ${oldStatus}`,
      updatedBy: req.user._id
    });

    await order.save();

    // Log activity
    if (req.user) {
      await ActivityLog.create({
        user: req.user._id,
        action: 'update_order_status',
        category: 'orders',
        description: `Updated order ${order.orderNumber} status from ${oldStatus} to ${normalized}`,
        metadata: { orderId: order._id, oldStatus, newStatus: normalized }
      });
    }

    res.status(200).json({
      status: 'success',
      data: order,
      message: `Order status updated to ${normalized}`
    });
  } catch (error) {
    console.error('❌ updateOrderStatus error:', error);
    next(error);
  }
};

// Assign delivery agent to order
exports.assignDeliveryAgent = async (req, res, next) => {
  try {
    const { agentId } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { deliveryAgent: agentId },
      { new: true }
    ).populate('deliveryAgent', 'name phone');

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    // Log activity
    if (req.user) {
      await ActivityLog.create({
        user: req.user._id,
        action: 'assign_delivery_agent',
        category: 'orders',
        description: `Assigned delivery agent to order ${order.orderNumber}`,
        metadata: { orderId: order._id, agentId }
      });
    }

    res.status(200).json({
      status: 'success',
      data: order,
      message: 'Delivery agent assigned successfully'
    });
  } catch (error) {
    next(error);
  }
};

// ------------------------
// Role Management
// ------------------------

// Update user role (promote/demote)
exports.updateUserRole = async (req, res, next) => {
  try {
    console.log('🔄 updateUserRole called with:', { userId: req.params.userId, role: req.body.role });
    console.log('👤 Current user:', req.user ? req.user.name : 'No user');

    const { userId } = req.params;
    const { role } = req.body;

    // Validate role
    const validRoles = ['user', 'admin', 'super-admin'];
    if (!validRoles.includes(role)) {
      console.log('❌ Invalid role specified:', role);
      return res.status(400).json({ status: 'error', message: 'Invalid role specified' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      console.log('❌ User not found:', userId);
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    console.log('✅ User role updated:', { userId, oldRole: user.role, newRole: role });

    // Log activity
    if (req.user) {
      await ActivityLog.create({
        user: req.user._id,
        action: 'update_user_role',
        category: 'user',
        description: `Changed role for user ${user.name} (${user.email}) from ${user.role} to ${role}`,
        metadata: { targetUser: userId, newRole: role, oldRole: user.role }
      });
    }

    res.status(200).json({
      status: 'success',
      data: user,
      message: `User role updated to ${role}`
    });
  } catch (error) {
    console.error('❌ updateUserRole error:', error);
    next(error);
  }
};

// Toggle user active status
exports.toggleUserStatus = async (req, res, next) => {
  try {
    console.log('🔄 toggleUserStatus called with userId:', req.params.userId);
    console.log('👤 Current user:', req.user ? req.user.name : 'No user');

    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      console.log('❌ User not found:', userId);
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    console.log('📋 Current user status:', user.isActive);

    const newStatus = !user.isActive;
    user.isActive = newStatus;
    await user.save();

    console.log('✅ User status updated to:', newStatus);

    // Log activity
    if (req.user) {
      await ActivityLog.create({
        user: req.user._id,
        action: newStatus ? 'activate_user' : 'deactivate_user',
        category: 'user',
        description: `${newStatus ? 'Activated' : 'Deactivated'} user account for ${user.name} (${user.email})`,
        metadata: { targetUser: userId, status: newStatus }
      });
    }

    res.status(200).json({
      status: 'success',
      data: { ...user.toObject(), isActive: newStatus },
      message: `User ${newStatus ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    console.error('❌ toggleUserStatus error:', error);
    next(error);
  }
};

// Get role statistics
exports.getRoleStats = async (req, res, next) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          activeCount: {
            $sum: { $cond: ['$isActive', 1, 0] }
          }
        }
      }
    ]);

    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });

    res.status(200).json({
      status: 'success',
      data: {
        total: totalUsers,
        active: activeUsers,
        byRole: stats
      }
    });
  } catch (error) {
    next(error);
  }
};
