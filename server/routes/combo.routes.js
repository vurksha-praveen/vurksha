const express = require('express');
const router = express.Router();
const comboController = require('../controllers/combo.controller');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', comboController.getAllCombos);
router.get('/:id', comboController.getComboById);

// Admin routes
router.post('/', protect, authorize('admin'), comboController.createCombo);
router.put('/:id', protect, authorize('admin'), comboController.updateCombo);
router.delete('/:id', protect, authorize('admin'), comboController.deleteCombo);

module.exports = router;
