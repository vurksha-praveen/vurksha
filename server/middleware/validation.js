const { body, query, param, validationResult } = require('express-validator');
const DOMPurify = require('isomorphic-dompurify');
const validator = require('validator');
const path = require('path');
const crypto = require('crypto');

// Custom validation rules
const customValidators = {
  // Strong password validation
  isStrongPassword: (value) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumbers = /\d/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
    
    return value.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
  },

  // Indian phone number validation
  isIndianPhone: (value) => {
    const phoneRegex = /^(\+91|91|0)?[6789]\d{9}$/;
    return phoneRegex.test(value.replace(/\s+/g, ''));
  },

  // Product SKU validation
  isValidSKU: (value) => {
    const skuRegex = /^[A-Z0-9]{3,20}$/;
    return skuRegex.test(value);
  },

  // Price validation (supports Indian currency format)
  isValidPrice: (value) => {
    const price = parseFloat(value);
    return !isNaN(price) && price >= 0 && price <= 999999;
  },

  // Category validation
  isValidCategory: (value) => {
    const allowedCategories = [
      'vegetables', 'fruits', 'dairy', 'grains', 'spices', 
      'beverages', 'snacks', 'frozen', 'organic', 'bakery'
    ];
    return allowedCategories.includes(value.toLowerCase());
  },

  // Order status validation
  isValidOrderStatus: (value) => {
    const allowedStatuses = [
      'pending', 'confirmed', 'processing', 'shipped', 
      'delivered', 'cancelled', 'refunded'
    ];
    return allowedStatuses.includes(value.toLowerCase());
  },

  // File extension validation
  isValidImageExtension: (filename) => {
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    const ext = path.extname(filename).toLowerCase();
    return allowedExtensions.includes(ext);
  },

  // Safe filename validation (prevent path traversal)
  isSafeFilename: (filename) => {
    const dangerousPatterns = [
      /\.\./,  // Parent directory
      /\//,    // Forward slash
      /\\/,    // Backslash
      /:/,     // Colon (Windows drive)
      /\*/,    // Wildcard
      /\?/,    // Question mark
      /"/,     // Quote
      /</,     // Less than
      />/,     // Greater than
      /\|/,    // Pipe
      /\0/     // Null byte
    ];
    
    return !dangerousPatterns.some(pattern => pattern.test(filename));
  }
};

// Sanitization functions
const sanitizers = {
  // HTML sanitization
  sanitizeHtml: (input) => {
    if (typeof input !== 'string') return input;
    return DOMPurify.sanitize(input, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
      ALLOWED_ATTR: []
    });
  },

  // SQL injection prevention
  sanitizeSql: (input) => {
    if (typeof input !== 'string') return input;
    return input.replace(/['";\\]/g, '');
  },

  // NoSQL injection prevention
  sanitizeNoSql: (input) => {
    if (typeof input === 'object' && input !== null) {
      return JSON.parse(JSON.stringify(input).replace(/\$where|\$ne|\$gt|\$lt|\$gte|\$lte|\$in|\$nin|\$regex/g, ''));
    }
    return input;
  },

  // Remove control characters
  removeControlChars: (input) => {
    if (typeof input !== 'string') return input;
    return input.replace(/[\x00-\x1F\x7F]/g, '');
  },

  // Normalize whitespace
  normalizeWhitespace: (input) => {
    if (typeof input !== 'string') return input;
    return input.replace(/\s+/g, ' ').trim();
  },

  // Phone number sanitization
  sanitizePhone: (input) => {
    if (typeof input !== 'string') return input;
    return input.replace(/[^\d+]/g, '');
  }
};

// Validation schemas for different entities
const validationSchemas = {
  // User registration validation
  userRegistration: [
    body('name')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('Name can only contain letters and spaces')
      .customSanitizer(sanitizers.normalizeWhitespace),
    
    body('email')
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail()
      .isLength({ max: 100 })
      .withMessage('Email too long'),
    
    body('password')
      .custom(customValidators.isStrongPassword)
      .withMessage('Password must be at least 8 characters with uppercase, lowercase, number and special character'),
    
    body('phone')
      .optional()
      .custom(customValidators.isIndianPhone)
      .withMessage('Please provide a valid Indian phone number')
      .customSanitizer(sanitizers.sanitizePhone)
  ],

  // Product validation
  product: [
    body('name')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Product name must be between 2 and 100 characters')
      .customSanitizer(sanitizers.sanitizeHtml)
      .customSanitizer(sanitizers.normalizeWhitespace),
    
    body('description')
      .optional()
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters')
      .customSanitizer(sanitizers.sanitizeHtml),
    
    body('basePrice')
      .custom(customValidators.isValidPrice)
      .withMessage('Price must be a valid number between 0 and 999999'),
    
    body('category')
      .custom(customValidators.isValidCategory)
      .withMessage('Invalid category'),
    
    body('sku')
      .optional()
      .custom(customValidators.isValidSKU)
      .withMessage('SKU must be 3-20 alphanumeric characters'),
    
    body('stock')
      .optional()
      .isInt({ min: 0, max: 999999 })
      .withMessage('Stock must be a non-negative integer'),
    
    
    body('weights')
      .optional()
      .isArray()
      .withMessage('Weights must be an array'),
    
    body('weights.*.weight')
      .optional()
      .isNumeric()
      .withMessage('Weight must be numeric'),
    
    body('weights.*.unit')
      .optional()
      .isIn(['g', 'kg', 'ml', 'l', 'piece'])
      .withMessage('Invalid weight unit')
  ],

  // Order validation
  order: [
    body('items')
      .isArray({ min: 1 })
      .withMessage('Order must contain at least one item'),
    
    body('items.*.productId')
      .isMongoId()
      .withMessage('Invalid product ID'),
    
    body('items.*.quantity')
      .isInt({ min: 1, max: 100 })
      .withMessage('Quantity must be between 1 and 100'),
    
    body('deliveryAddress')
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Delivery address must be between 10 and 500 characters')
      .customSanitizer(sanitizers.sanitizeHtml),
    
    body('phone')
      .custom(customValidators.isIndianPhone)
      .withMessage('Please provide a valid phone number')
      .customSanitizer(sanitizers.sanitizePhone),
    
    body('paymentMethod')
      .isIn(['cod', 'online', 'wallet'])
      .withMessage('Invalid payment method')
  ],

  // Order status update validation
  orderStatusUpdate: [
    body('status')
      .custom(customValidators.isValidOrderStatus)
      .withMessage('Invalid order status'),
    
    body('reason')
      .optional()
      .isLength({ max: 200 })
      .withMessage('Reason cannot exceed 200 characters')
      .customSanitizer(sanitizers.sanitizeHtml)
  ],

  // Query parameter validation
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1, max: 1000 })
      .withMessage('Page must be between 1 and 1000'),
    
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    
    query('search')
      .optional()
      .isLength({ max: 100 })
      .withMessage('Search query too long')
      .customSanitizer(sanitizers.sanitizeHtml)
      .customSanitizer(sanitizers.normalizeWhitespace),
    
    query('sort')
      .optional()
      .isIn(['name', 'price', 'createdAt', 'updatedAt', '-name', '-price', '-createdAt', '-updatedAt'])
      .withMessage('Invalid sort parameter')
  ],

  // File upload validation
  fileUpload: [
    body('filename')
      .optional()
      .custom(customValidators.isSafeFilename)
      .withMessage('Invalid filename'),
    
    body('fileType')
      .optional()
      .isIn(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
      .withMessage('Invalid file type')
  ]
};

// Advanced validation middleware
const validateRequest = (schema) => {
  return async (req, res, next) => {
    // Run validations
    await Promise.all(schema.map(validation => validation.run(req)));
    
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      const formattedErrors = {};
      const errorArray = errors.array();
      
      // Group errors by field
      errorArray.forEach(error => {
        if (!formattedErrors[error.param]) {
          formattedErrors[error.param] = [];
        }
        formattedErrors[error.param].push(error.msg);
      });
      
      // Log validation errors for monitoring
      console.warn('Validation failed:', {
        path: req.path,
        method: req.method,
        errors: formattedErrors,
        userId: req.user?.id
      });
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: formattedErrors,
        code: 'VALIDATION_ERROR'
      });
    }
    
    next();
  };
};

// File validation middleware
const validateFile = (options = {}) => {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB default
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp'],
    required = false
  } = options;
  
  return (req, res, next) => {
    if (!req.file && required) {
      return res.status(400).json({
        success: false,
        message: 'File is required',
        code: 'FILE_REQUIRED'
      });
    }
    
    if (!req.file) {
      return next();
    }
    
    // Check file size
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        message: `File size exceeds limit of ${maxSize / (1024 * 1024)}MB`,
        code: 'FILE_TOO_LARGE'
      });
    }
    
    // Check file type
    if (!allowedTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`,
        code: 'FILE_TYPE_NOT_ALLOWED'
      });
    }
    
    // Check filename safety
    if (!customValidators.isSafeFilename(req.file.originalname)) {
      return res.status(400).json({
        success: false,
        message: 'Unsafe filename detected',
        code: 'UNSAFE_FILENAME'
      });
    }
    
    // Generate secure filename
    const ext = path.extname(req.file.originalname);
    const secureFilename = `${crypto.randomUUID()}${ext}`;
    req.file.secureFilename = secureFilename;
    
    next();
  };
};

// Output sanitization middleware
const sanitizeOutput = (req, res, next) => {
  const originalJson = res.json;
  
  res.json = function(data) {
    // Recursively sanitize output data
    const sanitizedData = sanitizeObjectRecursive(data);
    originalJson.call(this, sanitizedData);
  };
  
  next();
};

// Recursive object sanitization for output
const sanitizeObjectRecursive = (obj) => {
  if (obj === null || typeof obj !== 'object') {
    return typeof obj === 'string' ? sanitizers.sanitizeHtml(obj) : obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObjectRecursive);
  }
  
  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    sanitized[key] = sanitizeObjectRecursive(value);
  }
  
  return sanitized;
};

// Request size validation middleware
const validateRequestSize = (maxSize = '10mb') => {
  return (req, res, next) => {
    const contentLength = parseInt(req.headers['content-length']);
    const maxBytes = typeof maxSize === 'string' ? 
      parseInt(maxSize) * (maxSize.includes('mb') ? 1024 * 1024 : 1024) : 
      maxSize;
    
    if (contentLength > maxBytes) {
      return res.status(413).json({
        success: false,
        message: 'Request entity too large',
        code: 'REQUEST_TOO_LARGE'
      });
    }
    
    next();
  };
};

module.exports = {
  validationSchemas,
  validateRequest,
  validateFile,
  sanitizeOutput,
  validateRequestSize,
  customValidators,
  sanitizers
};
