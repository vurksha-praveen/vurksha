const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/delivery.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// Delivery agent routes
router.get('/my-deliveries', authorize('delivery'), deliveryController.getMyDeliveries);
router.put('/location', authorize('delivery'), deliveryController.updateLocation);
router.put('/availability', authorize('delivery'), deliveryController.updateAvailability);

// Admin routes
router.use(authorize('admin'));
router.get('/agents', deliveryController.getAllAgents);
router.get('/agents/:id', deliveryController.getAgentById);
router.post('/agents', deliveryController.createAgent);
router.put('/agents/:id', deliveryController.updateAgent);
router.put('/agents/:id/verify', deliveryController.verifyAgent);

module.exports = router;
