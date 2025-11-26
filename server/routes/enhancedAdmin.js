const express = require('express');
const router = express.Router();

// Import all middleware
const { enhancedAuth, requirePermission, requireRole, auditLog } = require('../middleware/enhancedAuth');
const { validationSchemas, validateRequest, validateFile, sanitizeOutput } = require('../middleware/validation');
const { asyncHandler, NotFoundError, ConflictError, ValidationError } = require('../middleware/enhancedErrorHandler');
const { cacheMiddleware, invalidateCache, queryOptimizer } = require('../middleware/performance');
const { createUploadMiddleware, processUploadedFile, fileCleanup } = require('../middleware/fileHandler');

// Apply middleware to all admin routes
router.use(enhancedAuth);
router.use(requireRole(['admin', 'super_admin']));
router.use(sanitizeOutput);

// PRODUCT MANAGEMENT ENDPOINTS

// Get all products with advanced filtering, caching, and pagination
router.get('/products', 
  validateRequest(validationSchemas.pagination),
  cacheMiddleware({ 
    ttl: 300, // 5 minutes cache
    keyGenerator: (req) => `admin:products:${JSON.stringify(req.query)}`,
    condition: (req) => !req.query.nocache
  }),
  requirePermission('products:read'),
  asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 10,
      search = '',
      category = 'all',
      status = 'all',
      sort = '-createdAt',
      fields
    } = req.query;

    // Build query with optimization
    const { skip, limit: validLimit } = queryOptimizer.paginate(page, limit);
    const sortObj = queryOptimizer.parseSort(sort);
    const selectFields = queryOptimizer.selectFields(fields);

    // Mock database query with realistic data
    let mockProducts = Array.from({ length: 250 }, (_, index) => ({
      id: `PROD${String(index + 1).padStart(3, '0')}`,
      name: `Product ${index + 1}`,
      slug: `product-${index + 1}`,
      sku: `SKU${String(index + 1).padStart(6, '0')}`,
      basePrice: Math.floor(Math.random() * 500) + 50,
      salePrice: Math.floor(Math.random() * 400) + 40,
      category: ['vegetables', 'fruits', 'dairy', 'grains', 'spices'][Math.floor(Math.random() * 5)],
      description: `High-quality ${['organic', 'fresh', 'premium', 'natural'][Math.floor(Math.random() * 4)]} product ${index + 1}`,
      shortDescription: `Quality product ${index + 1}`,
      image: `/uploads/images/product-${index + 1}.jpg`,
      gallery: [
        `/uploads/images/product-${index + 1}-1.jpg`,
        `/uploads/images/product-${index + 1}-2.jpg`
      ],
      stock: Math.floor(Math.random() * 100),
      lowStockThreshold: 10,
      discount: Math.floor(Math.random() * 30),
      isActive: Math.random() > 0.1,
      isFeatured: Math.random() > 0.7,
      isOrganic: Math.random() > 0.6,
      tags: ['fresh', 'organic', 'local'].slice(0, Math.floor(Math.random() * 3) + 1),
      nutritionInfo: {
        calories: Math.floor(Math.random() * 200) + 50,
        protein: Math.floor(Math.random() * 20) + 2,
        carbs: Math.floor(Math.random() * 30) + 5,
        fat: Math.floor(Math.random() * 10) + 1
      },
      weights: [
        { weight: '500', unit: 'g', priceMultiplier: 0.6, stock: Math.floor(Math.random() * 50) },
        { weight: '1', unit: 'kg', priceMultiplier: 1, stock: Math.floor(Math.random() * 30) },
        { weight: '2', unit: 'kg', priceMultiplier: 1.8, stock: Math.floor(Math.random() * 20) }
      ],
      seo: {
        metaTitle: `Buy ${index + 1} - Fresh & Organic`,
        metaDescription: `Premium quality product ${index + 1} available online`,
        keywords: ['organic', 'fresh', 'quality']
      },
      vendor: {
        id: `VENDOR${Math.floor(Math.random() * 10) + 1}`,
        name: `Vendor ${Math.floor(Math.random() * 10) + 1}`,
        rating: (Math.random() * 2 + 3).toFixed(1)
      },
      ratings: {
        average: (Math.random() * 2 + 3).toFixed(1),
        count: Math.floor(Math.random() * 100) + 10,
        distribution: {
          5: Math.floor(Math.random() * 50) + 20,
          4: Math.floor(Math.random() * 30) + 10,
          3: Math.floor(Math.random() * 15) + 5,
          2: Math.floor(Math.random() * 8) + 2,
          1: Math.floor(Math.random() * 5) + 1
        }
      },
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdBy: 'admin',
      updatedBy: 'admin'
    }));

    // Apply filters
    if (search) {
      const searchLower = search.toLowerCase();
      mockProducts = mockProducts.filter(product =>
        product.name.toLowerCase().includes(searchLower) ||
        product.category.toLowerCase().includes(searchLower) ||
        product.sku.toLowerCase().includes(searchLower) ||
        product.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    if (category !== 'all') {
      mockProducts = mockProducts.filter(product => product.category === category);
    }

    if (status !== 'all') {
      mockProducts = mockProducts.filter(product =>
        status === 'active' ? product.isActive : !product.isActive
      );
    }

    // Apply sorting
    mockProducts.sort((a, b) => {
      const sortField = Object.keys(sortObj)[0];
      const sortOrder = sortObj[sortField];
      
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (sortField === 'createdAt' || sortField === 'updatedAt') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      
      if (aVal < bVal) return -1 * sortOrder;
      if (aVal > bVal) return 1 * sortOrder;
      return 0;
    });

    // Apply pagination
    const total = mockProducts.length;
    const paginatedProducts = mockProducts.slice(skip, skip + validLimit);

    // Apply field selection if specified
    let responseProducts = paginatedProducts;
    if (Object.keys(selectFields).length > 0) {
      responseProducts = paginatedProducts.map(product => {
        const filtered = {};
        Object.keys(selectFields).forEach(field => {
          if (product[field] !== undefined) {
            filtered[field] = product[field];
          }
        });
        return filtered;
      });
    }

    res.set('X-Total-Count', total.toString());
    res.json({
      success: true,
      data: {
        products: responseProducts,
        pagination: {
          page: parseInt(page),
          limit: validLimit,
          total,
          pages: Math.ceil(total / validLimit),
          hasNext: skip + validLimit < total,
          hasPrev: page > 1
        },
        filters: {
          search,
          category,
          status,
          sort
        }
      }
    });
  })
);

// Get single product
router.get('/products/:id',
  cacheMiddleware({ ttl: 600 }), // 10 minutes cache
  requirePermission('products:read'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // Mock product lookup
    const product = {
      id,
      name: `Product ${id}`,
      slug: `product-${id}`,
      sku: `SKU${id.padStart(6, '0')}`,
      basePrice: 150,
      salePrice: 120,
      category: 'vegetables',
      description: 'High-quality organic product',
      image: `/uploads/images/product-${id}.jpg`,
      stock: 50,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    res.json({
      success: true,
      data: product
    });
  })
);

// Create new product
router.post('/products',
  validateRequest(validationSchemas.product),
  requirePermission('products:write'),
  auditLog('CREATE_PRODUCT'),
  invalidateCache(['admin:products:*', 'products:*']),
  asyncHandler(async (req, res) => {
    const productData = {
      ...req.body,
      id: `PROD${Date.now()}`,
      slug: req.body.name.toLowerCase().replace(/\s+/g, '-'),
      sku: `SKU${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: req.user.id,
      updatedBy: req.user.id
    };

    // Simulate database save with validation
    if (req.body.sku) {
      // Check for duplicate SKU
      const existingProduct = false; // Mock check
      if (existingProduct) {
        throw new ConflictError('Product with this SKU already exists');
      }
    }

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500));

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: productData
    });
  })
);

// Update product
router.put('/products/:id',
  validateRequest(validationSchemas.product),
  requirePermission('products:write'),
  auditLog('UPDATE_PRODUCT'),
  invalidateCache([
    (req) => `admin:products:*`,
    (req) => `product:${req.params.id}`,
    'products:*'
  ]),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // Mock product lookup
    const existingProduct = { id, name: 'Existing Product' }; // Mock
    if (!existingProduct) {
      throw new NotFoundError('Product not found');
    }

    const updatedProduct = {
      ...existingProduct,
      ...req.body,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user.id
    };

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 300));

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  })
);

// Delete product
router.delete('/products/:id',
  requirePermission('products:delete'),
  auditLog('DELETE_PRODUCT'),
  invalidateCache([
    (req) => `admin:products:*`,
    (req) => `product:${req.params.id}`,
    'products:*'
  ]),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // Mock product lookup
    const product = { id, name: 'Product to delete' }; // Mock
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    // Check for dependencies (orders, etc.)
    const hasOrders = false; // Mock check
    if (hasOrders) {
      throw new ConflictError('Cannot delete product with existing orders');
    }

    // Delete associated files
    if (product.image) {
      await fileCleanup.deleteFile(product.image).catch(console.error);
    }

    // Simulate deletion
    await new Promise(resolve => setTimeout(resolve, 200));

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  })
);

// Bulk operations
router.post('/products/bulk',
  requirePermission('products:write'),
  auditLog('BULK_PRODUCT_OPERATION'),
  invalidateCache(['admin:products:*', 'products:*']),
  asyncHandler(async (req, res) => {
    const { action, productIds, data } = req.body;
    
    if (!action || !productIds || !Array.isArray(productIds)) {
      throw new ValidationError('Invalid bulk operation data');
    }

    const allowedActions = ['activate', 'deactivate', 'delete', 'update_category', 'update_discount'];
    if (!allowedActions.includes(action)) {
      throw new ValidationError('Invalid bulk action');
    }

    // Simulate bulk operation
    const results = {
      success: productIds.length,
      failed: 0,
      errors: []
    };

    await new Promise(resolve => setTimeout(resolve, 1000));

    res.json({
      success: true,
      message: `Bulk ${action} completed`,
      data: results
    });
  })
);

// Upload product image
router.post('/products/:id/image',
  requirePermission('products:write'),
  createUploadMiddleware('IMAGE'),
  processUploadedFile({ generateThumbnail: true }),
  auditLog('UPLOAD_PRODUCT_IMAGE'),
  invalidateCache([
    (req) => `product:${req.params.id}`,
    'admin:products:*'
  ]),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    if (!req.file) {
      throw new ValidationError('No image file provided');
    }

    // Update product with new image URL
    const imageUrl = req.file.secureUrl;
    
    res.json({
      success: true,
      message: 'Product image uploaded successfully',
      data: {
        imageUrl,
        thumbnails: req.file.thumbnails || []
      }
    });
  })
);

// ORDER MANAGEMENT ENDPOINTS

// Get all orders with advanced filtering
router.get('/orders',
  validateRequest(validationSchemas.pagination),
  cacheMiddleware({ 
    ttl: 60, // 1 minute cache for orders
    condition: (req) => !req.query.realtime
  }),
  requirePermission('orders:read'),
  asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = 'all',
      paymentStatus = 'all',
      dateFrom,
      dateTo,
      sort = '-createdAt'
    } = req.query;

    const { skip, limit: validLimit } = queryOptimizer.paginate(page, limit);
    const sortObj = queryOptimizer.parseSort(sort);

    // Mock orders data
    let mockOrders = Array.from({ length: 500 }, (_, index) => ({
      id: `ORD${String(index + 1).padStart(4, '0')}`,
      orderNumber: `VRK${Date.now() + index}`,
      customer: {
        id: `CUST${Math.floor(Math.random() * 100) + 1}`,
        name: `Customer ${index + 1}`,
        email: `customer${index + 1}@example.com`,
        phone: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`
      },
      status: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'][Math.floor(Math.random() * 6)],
      paymentStatus: ['pending', 'paid', 'failed', 'refunded'][Math.floor(Math.random() * 4)],
      paymentMethod: ['cod', 'online', 'wallet'][Math.floor(Math.random() * 3)],
      items: Array.from({ length: Math.floor(Math.random() * 5) + 1 }, (_, i) => ({
        productId: `PROD${i + 1}`,
        name: `Product ${i + 1}`,
        quantity: Math.floor(Math.random() * 3) + 1,
        price: Math.floor(Math.random() * 200) + 50,
        weight: '1kg'
      })),
      pricing: {
        subtotal: Math.floor(Math.random() * 1000) + 100,
        discount: Math.floor(Math.random() * 100),
        deliveryFee: Math.floor(Math.random() * 50) + 20,
        tax: Math.floor(Math.random() * 50) + 10,
        total: Math.floor(Math.random() * 1200) + 200
      },
      delivery: {
        address: `Address ${index + 1}, City, State - 123456`,
        type: ['standard', 'express', 'same_day'][Math.floor(Math.random() * 3)],
        estimatedDate: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        trackingNumber: `TRK${Date.now() + index}`
      },
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
    }));

    // Apply filters
    if (search) {
      const searchLower = search.toLowerCase();
      mockOrders = mockOrders.filter(order =>
        order.id.toLowerCase().includes(searchLower) ||
        order.orderNumber.toLowerCase().includes(searchLower) ||
        order.customer.name.toLowerCase().includes(searchLower) ||
        order.customer.email.toLowerCase().includes(searchLower)
      );
    }

    if (status !== 'all') {
      mockOrders = mockOrders.filter(order => order.status === status);
    }

    if (paymentStatus !== 'all') {
      mockOrders = mockOrders.filter(order => order.paymentStatus === paymentStatus);
    }

    // Date filtering
    if (dateFrom) {
      mockOrders = mockOrders.filter(order => new Date(order.createdAt) >= new Date(dateFrom));
    }
    if (dateTo) {
      mockOrders = mockOrders.filter(order => new Date(order.createdAt) <= new Date(dateTo));
    }

    // Apply sorting and pagination
    const total = mockOrders.length;
    const paginatedOrders = mockOrders.slice(skip, skip + validLimit);

    res.set('X-Total-Count', total.toString());
    res.json({
      success: true,
      data: {
        orders: paginatedOrders,
        pagination: {
          page: parseInt(page),
          limit: validLimit,
          total,
          pages: Math.ceil(total / validLimit)
        },
        summary: {
          totalOrders: total,
          totalRevenue: mockOrders.reduce((sum, order) => sum + order.pricing.total, 0),
          averageOrderValue: total > 0 ? mockOrders.reduce((sum, order) => sum + order.pricing.total, 0) / total : 0
        }
      }
    });
  })
);

// Update order status with validation
router.put('/orders/:id/status',
  validateRequest(validationSchemas.orderStatusUpdate),
  requirePermission('orders:write'),
  auditLog('UPDATE_ORDER_STATUS'),
  invalidateCache(['admin:orders:*', (req) => `order:${req.params.id}`]),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, reason, notifyCustomer = true } = req.body;

    // Mock order lookup
    const order = { id, status: 'pending', customer: { email: 'test@example.com' } };
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    // Validate status transition
    const statusTransitions = {
      'pending': ['confirmed', 'cancelled'],
      'confirmed': ['processing', 'cancelled'],
      'processing': ['shipped', 'cancelled'],
      'shipped': ['delivered'],
      'delivered': ['refunded'],
      'cancelled': [],
      'refunded': []
    };

    const allowedTransitions = statusTransitions[order.status] || [];
    if (!allowedTransitions.includes(status)) {
      throw new ValidationError(`Cannot change status from ${order.status} to ${status}`);
    }

    // Update order status
    const updatedOrder = {
      ...order,
      status,
      statusHistory: [
        ...(order.statusHistory || []),
        {
          status,
          reason,
          updatedBy: req.user.id,
          updatedAt: new Date().toISOString()
        }
      ],
      updatedAt: new Date().toISOString()
    };

    // Send notification if requested
    if (notifyCustomer) {
      // Mock notification sending
      console.log(`Notification sent to ${order.customer.email} about status change to ${status}`);
    }

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: updatedOrder
    });
  })
);

// Export orders
router.get('/orders/export',
  requirePermission('orders:read'),
  auditLog('EXPORT_ORDERS'),
  asyncHandler(async (req, res) => {
    const { format = 'csv', status, dateFrom, dateTo } = req.query;
    
    // Mock export data generation
    const csvData = `Order ID,Customer Name,Email,Status,Amount,Date
ORD0001,John Doe,john@example.com,delivered,₹500,2025-01-01
ORD0002,Jane Smith,jane@example.com,shipped,₹750,2025-01-02`;

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=orders-${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csvData);
    } else {
      res.json({
        success: true,
        data: csvData,
        format
      });
    }
  })
);

// ANALYTICS ENDPOINTS

// Dashboard analytics
router.get('/analytics/dashboard',
  cacheMiddleware({ ttl: 300 }), // 5 minutes cache
  requirePermission('admin:analytics'),
  asyncHandler(async (req, res) => {
    const { period = '7d' } = req.query;
    
    // Mock analytics data
    const analytics = {
      overview: {
        totalOrders: 1250,
        totalRevenue: 125000,
        totalCustomers: 850,
        averageOrderValue: 100,
        growthRate: {
          orders: 12.5,
          revenue: 18.3,
          customers: 8.7
        }
      },
      charts: {
        revenue: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          value: Math.floor(Math.random() * 5000) + 1000
        })),
        orders: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          value: Math.floor(Math.random() * 50) + 10
        }))
      },
      topProducts: Array.from({ length: 10 }, (_, i) => ({
        id: `PROD${i + 1}`,
        name: `Product ${i + 1}`,
        sales: Math.floor(Math.random() * 100) + 20,
        revenue: Math.floor(Math.random() * 10000) + 2000
      })),
      recentOrders: Array.from({ length: 5 }, (_, i) => ({
        id: `ORD${1000 + i}`,
        customer: `Customer ${i + 1}`,
        amount: Math.floor(Math.random() * 500) + 100,
        status: ['pending', 'confirmed', 'shipped'][Math.floor(Math.random() * 3)],
        createdAt: new Date(Date.now() - i * 60 * 60 * 1000).toISOString()
      }))
    };

    res.json({
      success: true,
      data: analytics,
      period,
      generatedAt: new Date().toISOString()
    });
  })
);

// SYSTEM ENDPOINTS

// Health check
router.get('/health',
  asyncHandler(async (req, res) => {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    };

    res.json({
      success: true,
      data: health
    });
  })
);

module.exports = router;
