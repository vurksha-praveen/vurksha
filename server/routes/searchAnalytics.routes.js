const express = require('express');
const router = express.Router();
const searchAnalyticsController = require('../controllers/searchAnalytics.controller');
const { protect, authorize } = require('../middleware/auth');

// Track search (public route, but authenticated users get tracked)
router.post('/track', searchAnalyticsController.trackSearch);

// Get popular searches (admin only)
router.get('/popular', protect, authorize('admin'), searchAnalyticsController.getPopularSearches);

// Get search statistics (admin only)
router.get('/stats', protect, authorize('admin'), searchAnalyticsController.getSearchStats);

module.exports = router;
