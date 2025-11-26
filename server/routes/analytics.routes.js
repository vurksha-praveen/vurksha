const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/sales', analyticsController.getSalesAnalytics);
router.get('/revenue', analyticsController.getRevenueAnalytics);
router.get('/products', analyticsController.getProductAnalytics);
router.get('/customers', analyticsController.getCustomerAnalytics);
router.get('/farmers', analyticsController.getFarmerAnalytics);

module.exports = router;
