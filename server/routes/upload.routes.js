const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const uploadController = require('../controllers/upload.controller');

// Admin-only image upload
router.post('/upload', protect, authorize('admin'), uploadController.uploadImage);

module.exports = router;
