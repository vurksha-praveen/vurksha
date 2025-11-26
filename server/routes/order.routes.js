const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', orderController.createOrder);
router.get('/', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);
router.put('/:id/cancel', orderController.cancelOrder);
router.post('/:id/reorder', orderController.reorder);
router.post('/:id/review', orderController.addOrderReview);

// Admin routes
router.get('/admin/all', authorize('admin'), orderController.getAllOrders);
router.put('/:id/status', authorize('admin', 'delivery'), orderController.updateOrderStatus);
router.post('/:id/assign-delivery', authorize('admin'), orderController.assignDeliveryAgent);

module.exports = router;
