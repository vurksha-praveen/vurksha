const ActivityLog = require('../models/ActivityLog');

const logActivity = (category) => {
  return async (req, res, next) => {
    // Store original send function
    const originalSend = res.send;

    // Override send function
    res.send = function(data) {
      // Only log successful operations (2xx status codes)
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        const action = `${req.method} ${req.originalUrl}`;
        const description = generateDescription(req);

        ActivityLog.create({
          user: req.user._id,
          action,
          category,
          description,
          metadata: {
            method: req.method,
            path: req.originalUrl,
            body: sanitizeBody(req.body),
            params: req.params,
            query: req.query
          },
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
          status: 'success'
        }).catch(err => console.error('Activity log error:', err));
      }

      // Call original send
      originalSend.call(this, data);
    };

    next();
  };
};

// Generate human-readable description
const generateDescription = (req) => {
  const method = req.method;
  const path = req.originalUrl;

  if (path.includes('/products')) {
    if (method === 'POST') return 'Created a new product';
    if (method === 'PUT' || method === 'PATCH') return 'Updated product details';
    if (method === 'DELETE') return 'Deleted a product';
  }

  if (path.includes('/orders')) {
    if (method === 'POST') return 'Placed a new order';
    if (method === 'PUT' || method === 'PATCH') return 'Updated order status';
    if (method === 'DELETE') return 'Cancelled an order';
  }

  if (path.includes('/users')) {
    if (method === 'POST') return 'Created a new user';
    if (method === 'PUT' || method === 'PATCH') return 'Updated user information';
    if (method === 'DELETE') return 'Deleted a user';
  }

  return `${method} request to ${path}`;
};

// Remove sensitive data from body
const sanitizeBody = (body) => {
  if (!body) return {};
  
  const sanitized = { ...body };
  const sensitiveFields = ['password', 'token', 'secret', 'apiKey'];
  
  sensitiveFields.forEach(field => {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  });
  
  return sanitized;
};

module.exports = logActivity;
