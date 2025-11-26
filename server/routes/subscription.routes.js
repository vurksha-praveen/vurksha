const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const MilkSubscription = require('../models/MilkSubscription');
const User = require('../models/User');

// Milk subscription routes
router.post('/milk-subscription', protect, async (req, res) => {
  try {
    const { plan, duration = 30, deliveryAddress, deliveryTime, milkType = 'cow', specialInstructions } = req.body;

    const userId = req.user._id;
    const durationDays = Number(duration) || 30;
    const quantity = plan === '1L' ? 1 : 0.5;
    const PLAN_MONTHLY_PRICES = {
      '1L': 1600,  // ₹1,600 for 30 days
      '0.5L': 800, // ₹800 for 30 days
    };

    const basePrice = PLAN_MONTHLY_PRICES[plan];
    const price = Number.isFinite(basePrice)
      ? Math.round((basePrice / 30) * durationDays)
      : quantity * durationDays * 50; // Fallback to legacy per-liter rate if plan unrecognised

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    // Create subscription
    const subscription = new MilkSubscription({
      user: userId,
      plan,
      quantity,
      duration: durationDays,
      price,
      endDate,
      deliveryAddress: deliveryAddress || 'Default Address',
      deliveryTime: deliveryTime || 'Morning',
      milkType,
      specialInstructions
    });

    await subscription.save();

    res.status(201).json({
      status: 'success',
      message: 'Milk subscription created successfully',
      data: subscription
    });
  } catch (error) {
    console.error('Subscription error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }
    
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to create subscription'
    });
  }
});

// Get user's milk subscriptions
router.get('/milk-subscription', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { user: userId };
    if (status) {
      query.status = status;
    }

    // Get subscriptions with pagination
    const subscriptions = await MilkSubscription.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    // Get total count for pagination
    const total = await MilkSubscription.countDocuments(query);

    const subscriptionData = subscriptions.map((sub) => {
      const durationNumber = sub.duration || 0;
      const completed = sub.deliveriesCompleted || 0;
      const progressPercentage = durationNumber > 0
        ? Math.min(Math.round((completed / durationNumber) * 100), 100)
        : 0;

      return {
        _id: sub._id,
        plan: sub.plan,
        quantity: sub.quantity,
        duration: durationNumber,
        price: sub.price,
        startDate: sub.startDate,
        endDate: sub.endDate,
        deliveryAddress: sub.deliveryAddress,
        deliveryTime: sub.deliveryTime,
        milkType: sub.milkType,
        status: sub.status,
        paymentStatus: sub.paymentStatus,
        nextDeliveryDate: sub.nextDeliveryDate,
        deliveriesCompleted: completed,
        deliveriesRemaining: sub.deliveriesRemaining,
        progressPercentage,
        daysRemaining: Math.max(durationNumber - completed, 0),
        createdAt: sub.createdAt,
        updatedAt: sub.updatedAt
      };
    });

    res.status(200).json({
      status: 'success',
      data: subscriptionData,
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

module.exports = router;
