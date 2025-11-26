const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', optionalAuth, productController.getAllProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/categories', productController.getCategories);
router.get('/search', optionalAuth, productController.searchProducts);
router.get('/advanced-search', optionalAuth, productController.searchProducts);
router.get('/autocomplete', optionalAuth, productController.autocomplete);
router.get('/:id', optionalAuth, productController.getProductById);
router.post('/:id/review', protect, productController.addReview);

// Admin routes
router.use(protect, authorize('admin', 'farmer'));
router.post('/', upload.array('images', 5), productController.createProduct);
router.put('/:id', upload.array('images', 5), productController.updateProduct);
router.delete('/:id', productController.deleteProduct);
router.post('/bulk-upload', productController.bulkUpload);

module.exports = router;
