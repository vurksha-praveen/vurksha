const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Farmer = require('../models/Farmer');

exports.getSalesAnalytics = async (req, res, next) => {
  try {
    const { period = 'week' } = req.query;
    
    let startDate = new Date();
    if (period === 'day') startDate.setDate(startDate.getDate() - 1);
    else if (period === 'week') startDate.setDate(startDate.getDate() - 7);
    else if (period === 'month') startDate.setMonth(startDate.getMonth() - 1);
    else if (period === 'year') startDate.setFullYear(startDate.getFullYear() - 1);
    
    const sales = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, paymentStatus: 'paid' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          revenue: { $sum: '$total' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.status(200).json({ status: 'success', data: sales });
  } catch (error) {
    next(error);
  }
};

exports.getRevenueAnalytics = async (req, res, next) => {
  try {
    const revenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          total: { $sum: '$total' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.status(200).json({ status: 'success', data: revenue });
  } catch (error) {
    next(error);
  }
};

exports.getProductAnalytics = async (req, res, next) => {
  try {
    const topProducts = await Product.find({ isActive: true })
      .sort('-soldCount')
      .limit(10)
      .select('name soldCount basePrice category');
    
    const categoryStats = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalSold: { $sum: '$soldCount' }
        }
      }
    ]);
    
    res.status(200).json({
      status: 'success',
      data: { topProducts, categoryStats }
    });
  } catch (error) {
    next(error);
  }
};

exports.getCustomerAnalytics = async (req, res, next) => {
  try {
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const newCustomers = await User.countDocuments({
      role: 'customer',
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });
    
    const topCustomers = await Order.aggregate([
      {
        $group: {
          _id: '$user',
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$total' }
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 }
    ]);
    
    res.status(200).json({
      status: 'success',
      data: { totalCustomers, newCustomers, topCustomers }
    });
  } catch (error) {
    next(error);
  }
};

exports.getFarmerAnalytics = async (req, res, next) => {
  try {
    const totalFarmers = await Farmer.countDocuments({ isVerified: true });
    const topFarmers = await Farmer.find({ isVerified: true })
      .sort('-earnings.total')
      .limit(10)
      .populate('user', 'name');
    
    res.status(200).json({
      status: 'success',
      data: { totalFarmers, topFarmers }
    });
  } catch (error) {
    next(error);
  }
};
