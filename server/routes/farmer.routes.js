const express = require('express');
const router = express.Router();
const farmerController = require('../controllers/farmer.controller');
const { protect, authorize } = require('../middleware/auth');

router.get('/', farmerController.getAllFarmers);
router.get('/:id', farmerController.getFarmerById);

// Farmer routes
router.use(protect, authorize('farmer', 'admin'));
router.get('/dashboard/stats', farmerController.getDashboardStats);
router.get('/earnings', farmerController.getEarnings);
router.post('/harvest-schedule', farmerController.addHarvestSchedule);
router.put('/harvest-schedule/:id', farmerController.updateHarvestSchedule);

// Admin routes
router.post('/', authorize('admin'), farmerController.createFarmer);
router.put('/:id', authorize('admin'), farmerController.updateFarmer);
router.put('/:id/verify', authorize('admin'), farmerController.verifyFarmer);

module.exports = router;
