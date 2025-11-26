const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { body, validationResult, query } = require('express-validator');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const rateLimit = require('express-rate-limit');

// Rate limiting for admin endpoints
const adminRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many admin requests, please try again later'
});

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/products');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `product-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// Alias: update product via /inventory/:id
router.put('/inventory/:id', [
  body('name').optional().trim().notEmpty().withMessage('Product name cannot be empty')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().reduce((acc, error) => {
          acc[error.param] = error.msg;
          return acc;
        }, {})
      });
    }
    const { id } = req.params;
    const updateData = req.body;
    const updatedProduct = { id, ...updateData, updatedAt: new Date().toISOString() };
    await new Promise(resolve => setTimeout(resolve, 500));
    res.json({ success: true, message: 'Product updated successfully', product: updatedProduct });
  } catch (error) {
    console.error('Update product (inventory alias) error:', error);
    res.status(500).json({ success: false, message: 'Failed to update product' });
  }
});

// Alias: delete product via /inventory/:id
router.delete('/inventory/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await new Promise(resolve => setTimeout(resolve, 500));
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product (inventory alias) error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete product' });
  }
});

// Alias: support legacy /inventory endpoint for listing products
router.get('/inventory', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().trim().escape(),
  query('category').optional().trim(),
  query('status').optional().isIn(['all', 'active', 'inactive'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 10,
      search = '',
      category = 'all',
      status = 'all'
    } = req.query;

    const mockProducts = Array.from({ length: 100 }, (_, index) => ({
      id: `PROD${String(index + 1).padStart(3, '0')}`,
      name: `Product ${index + 1}`,
      basePrice: Math.floor(Math.random() * 500) + 50,
      category: ['vegetables', 'fruits', 'dairy'][Math.floor(Math.random() * 3)],
      description: `Description for product ${index + 1}`,
      image: '/images/products/tomatoes.jpg',
      stock: Math.floor(Math.random() * 100),
      discount: Math.floor(Math.random() * 30),
      isActive: Math.random() > 0.2,
      isFeatured: Math.random() > 0.7,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      weights: [
        { weight: '500', unit: 'g', priceMultiplier: 0.6 },
        { weight: '1', unit: 'kg', priceMultiplier: 1 }
      ]
    }));

    let filteredProducts = mockProducts;
    if (search) {
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (category !== 'all') {
      filteredProducts = filteredProducts.filter(product => product.category === category);
    }
    if (status !== 'all') {
      filteredProducts = filteredProducts.filter(product =>
        status === 'active' ? product.isActive : !product.isActive
      );
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

    res.json({
      success: true,
      products: paginatedProducts,
      total: filteredProducts.length,
      currentPage: parseInt(page),
      totalPages: Math.ceil(filteredProducts.length / limit)
    });
  } catch (error) {
    console.error('Get products (inventory alias) error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products'
    });
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, WebP) are allowed'));
    }
  }
});

// Apply middleware to all admin routes
router.use(adminRateLimit);
router.use(auth);
router.use(adminAuth);

// PRODUCT MANAGEMENT ENDPOINTS

// Get all products with pagination and filters
router.get('/products', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().trim().escape(),
  query('category').optional().trim(),
  query('status').optional().isIn(['all', 'active', 'inactive'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 10,
      search = '',
      category = 'all',
      status = 'all'
    } = req.query;

    // Mock data for development - replace with actual database queries
    const mockProducts = Array.from({ length: 100 }, (_, index) => ({
      id: `PROD${String(index + 1).padStart(3, '0')}`,
      name: `Product ${index + 1}`,
      basePrice: Math.floor(Math.random() * 500) + 50,
      category: ['vegetables', 'fruits', 'dairy'][Math.floor(Math.random() * 3)],
      description: `Description for product ${index + 1}`,
      image: '/images/products/tomatoes.jpg',
      stock: Math.floor(Math.random() * 100),
      discount: Math.floor(Math.random() * 30),
      isActive: Math.random() > 0.2,
      isFeatured: Math.random() > 0.7,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      weights: [
        { weight: '500', unit: 'g', priceMultiplier: 0.6 },
        { weight: '1', unit: 'kg', priceMultiplier: 1 }
      ]
    }));

    // Apply filters
    let filteredProducts = mockProducts;

    if (search) {
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category !== 'all') {
      filteredProducts = filteredProducts.filter(product => product.category === category);
    }

    if (status !== 'all') {
      filteredProducts = filteredProducts.filter(product =>
        status === 'active' ? product.isActive : !product.isActive
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

    res.json({
      success: true,
      products: paginatedProducts,
      total: filteredProducts.length,
      currentPage: parseInt(page),
      totalPages: Math.ceil(filteredProducts.length / limit)
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products'
    });
  }
});

// Create new product
router.post('/products', [
  body('name').trim().notEmpty().withMessage('Product name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('basePrice').isFloat({ min: 0.01 }).withMessage('Base price must be greater than 0'),
  body('category').notEmpty().withMessage('Category is required'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().reduce((acc, error) => {
          acc[error.param] = error.msg;
          return acc;
        }, {})
      });
    }

    const productData = req.body;
    
    // Mock product creation - replace with actual database logic
    const newProduct = {
      id: `PROD${Date.now()}`,
      ...productData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: newProduct
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create product'
    });
  }
});

// Update product
router.put('/products/:id', [
  body('name').optional().trim().notEmpty().withMessage('Product name cannot be empty')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('basePrice').optional().isFloat({ min: 0.01 }).withMessage('Base price must be greater than 0'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().reduce((acc, error) => {
          acc[error.param] = error.msg;
          return acc;
        }, {})
      });
    }

    const { id } = req.params;
    const updateData = req.body;

    // Mock product update - replace with actual database logic
    const updatedProduct = {
      id,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500));

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update product'
    });
  }
});

// Alias: create product via /inventory
router.post('/inventory', [
  body('name').trim().notEmpty().withMessage('Product name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('basePrice').isFloat({ min: 0.01 }).withMessage('Base price must be greater than 0'),
  body('category').notEmpty().withMessage('Category is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().reduce((acc, error) => {
          acc[error.param] = error.msg;
          return acc;
        }, {})
      });
    }

    const productData = req.body;
    const newProduct = {
      id: `PROD${Date.now()}`,
      ...productData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await new Promise(resolve => setTimeout(resolve, 1000));
    res.status(201).json({ success: true, message: 'Product created successfully', product: newProduct });
  } catch (error) {
    console.error('Create product (inventory alias) error:', error);
    res.status(500).json({ success: false, message: 'Failed to create product' });
  }
});

// Delete product
router.delete('/products/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Mock product deletion - replace with actual database logic
    // Check if product exists and has dependencies
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500));

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete product'
    });
  }
});

// Upload product image
router.post('/upload-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    // Generate public URL for the uploaded image
    const imageUrl = `/uploads/products/${req.file.filename}`;

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      imageUrl
    });
  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload image'
    });
  }
});

// ORDER MANAGEMENT ENDPOINTS

// Get all orders with pagination and filters
router.get('/orders', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().trim().escape(),
  query('status').optional().trim(),
  query('date').optional().isIn(['all', 'today', 'week', 'month'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 10,
      search = '',
      status = 'all',
      date = 'all'
    } = req.query;

    // Mock data for development - replace with actual database queries
    const mockOrders = Array.from({ length: 200 }, (_, index) => ({
      id: `ORD${String(index + 1).padStart(4, '0')}`,
      customerName: `Customer ${index + 1}`,
      customerEmail: `customer${index + 1}@example.com`,
      customerPhone: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      status: ['pending', 'confirmed', 'processing', 'shipped', 'delivered'][Math.floor(Math.random() * 5)],
      totalAmount: Math.floor(Math.random() * 2000) + 100,
      itemCount: Math.floor(Math.random() * 10) + 1,
      paymentMethod: Math.random() > 0.5 ? 'Online' : 'COD',
      deliveryAddress: `Address ${index + 1}`,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
    }));

    // Apply filters (similar to products)
    let filteredOrders = mockOrders;

    if (search) {
      filteredOrders = filteredOrders.filter(order =>
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customerName.toLowerCase().includes(search.toLowerCase()) ||
        order.customerEmail.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (status !== 'all') {
      filteredOrders = filteredOrders.filter(order => order.status === status);
    }

    // Date filtering logic would go here

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

    res.json({
      success: true,
      orders: paginatedOrders,
      total: filteredOrders.length,
      currentPage: parseInt(page),
      totalPages: Math.ceil(filteredOrders.length / limit)
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders'
    });
  }
});

// Update order status
router.put('/orders/:id/status', [
  body('status').notEmpty().withMessage('Status is required')
    .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'])
    .withMessage('Invalid status'),
  body('reason').optional().trim().isLength({ max: 200 }).withMessage('Reason too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { status, reason } = req.body;

    // Mock status update - replace with actual database logic
    // Add status transition validation here
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500));

    res.json({
      success: true,
      message: 'Order status updated successfully'
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update order status'
    });
  }
});

// Export orders
router.get('/orders/export', async (req, res) => {
  try {
    const { status, date } = req.query;

    // Mock CSV generation - replace with actual logic
    const csvData = `Order ID,Customer Name,Email,Status,Amount,Date
ORD0001,John Doe,john@example.com,delivered,₹500,2025-11-01
ORD0002,Jane Smith,jane@example.com,shipped,₹750,2025-11-02`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=orders.csv');
    res.send(csvData);
  } catch (error) {
    console.error('Export orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export orders'
    });
  }
});

// Error handling middleware
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 5MB.'
      });
    }
  }
  
  console.error('Admin route error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

module.exports = router;
