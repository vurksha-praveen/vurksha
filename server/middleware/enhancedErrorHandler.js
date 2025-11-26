const winston = require('winston');
const path = require('path');

// Error types and codes
const ERROR_TYPES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  CONFLICT_ERROR: 'CONFLICT_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
  FILE_ERROR: 'FILE_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_API_ERROR: 'EXTERNAL_API_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR'
};

// Configure Winston logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'vurksha-api' },
  transports: [
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({ 
      filename: path.join(__dirname, '../logs/error.log'), 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    // Write all logs with level 'info' and below to combined.log
    new winston.transports.File({ 
      filename: path.join(__dirname, '../logs/combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// Add console transport for development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Custom error classes
class AppError extends Error {
  constructor(message, statusCode, type = ERROR_TYPES.INTERNAL_ERROR, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.type = type;
    this.isOperational = isOperational;
    this.timestamp = new Date().toISOString();
    
    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, errors = {}) {
    super(message, 400, ERROR_TYPES.VALIDATION_ERROR);
    this.errors = errors;
  }
}

class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401, ERROR_TYPES.AUTHENTICATION_ERROR);
  }
}

class AuthorizationError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(message, 403, ERROR_TYPES.AUTHORIZATION_ERROR);
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404, ERROR_TYPES.NOT_FOUND_ERROR);
  }
}

class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, 409, ERROR_TYPES.CONFLICT_ERROR);
  }
}

class RateLimitError extends AppError {
  constructor(message = 'Rate limit exceeded') {
    super(message, 429, ERROR_TYPES.RATE_LIMIT_ERROR);
  }
}

class FileError extends AppError {
  constructor(message = 'File operation failed') {
    super(message, 400, ERROR_TYPES.FILE_ERROR);
  }
}

class DatabaseError extends AppError {
  constructor(message = 'Database operation failed') {
    super(message, 500, ERROR_TYPES.DATABASE_ERROR);
  }
}

class ExternalAPIError extends AppError {
  constructor(message = 'External API error') {
    super(message, 502, ERROR_TYPES.EXTERNAL_API_ERROR);
  }
}

// Error response formatter
const formatErrorResponse = (error, req) => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  const baseResponse = {
    success: false,
    message: error.message,
    type: error.type || ERROR_TYPES.INTERNAL_ERROR,
    timestamp: error.timestamp || new Date().toISOString(),
    path: req.path,
    method: req.method
  };

  // Add request ID if available
  if (req.id) {
    baseResponse.requestId = req.id;
  }

  // Add validation errors if present
  if (error.errors) {
    baseResponse.errors = error.errors;
  }

  // Add stack trace in development
  if (isDevelopment && error.stack) {
    baseResponse.stack = error.stack;
  }

  // Add additional error details in development
  if (isDevelopment) {
    baseResponse.details = {
      statusCode: error.statusCode,
      isOperational: error.isOperational
    };
  }

  return baseResponse;
};

// Main error handling middleware
const errorHandler = (error, req, res, next) => {
  let err = error;

  // Convert known errors to AppError instances
  if (error.name === 'ValidationError') {
    err = new ValidationError('Validation failed', error.errors);
  } else if (error.name === 'CastError') {
    err = new ValidationError('Invalid ID format');
  } else if (error.code === 11000) {
    // MongoDB duplicate key error
    const field = Object.keys(error.keyValue)[0];
    err = new ConflictError(`${field} already exists`);
  } else if (error.name === 'JsonWebTokenError') {
    err = new AuthenticationError('Invalid token');
  } else if (error.name === 'TokenExpiredError') {
    err = new AuthenticationError('Token expired');
  } else if (error.name === 'MulterError') {
    if (error.code === 'LIMIT_FILE_SIZE') {
      err = new FileError('File too large');
    } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      err = new FileError('Unexpected file field');
    } else {
      err = new FileError('File upload error');
    }
  } else if (!error.isOperational) {
    // Convert programming errors to operational errors
    err = new AppError('Something went wrong', 500, ERROR_TYPES.INTERNAL_ERROR, false);
  }

  // Log error details
  const logData = {
    error: {
      message: err.message,
      type: err.type,
      statusCode: err.statusCode,
      stack: err.stack,
      isOperational: err.isOperational
    },
    request: {
      method: req.method,
      path: req.path,
      query: req.query,
      params: req.params,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      userId: req.user?.id,
      sessionId: req.user?.sessionId
    }
  };

  // Log based on error severity
  if (err.statusCode >= 500) {
    logger.error('Server Error', logData);
  } else if (err.statusCode >= 400) {
    logger.warn('Client Error', logData);
  } else {
    logger.info('Request Error', logData);
  }

  // Send error response
  const response = formatErrorResponse(err, req);
  res.status(err.statusCode || 500).json(response);
};

// 404 handler
const notFoundHandler = (req, res, next) => {
  const error = new NotFoundError(`Route ${req.method} ${req.path} not found`);
  next(error);
};

// Async error wrapper
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Unhandled promise rejection handler
const handleUnhandledRejection = () => {
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Promise Rejection', {
      reason: reason.toString(),
      stack: reason.stack,
      promise
    });
    
    // Graceful shutdown
    process.exit(1);
  });
};

// Uncaught exception handler
const handleUncaughtException = () => {
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception', {
      message: error.message,
      stack: error.stack
    });
    
    // Graceful shutdown
    process.exit(1);
  });
};

// Health check endpoint with error monitoring
const healthCheck = (req, res) => {
  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '1.0.0'
  };

  // Add database connection status (implement based on your database)
  // healthData.database = await checkDatabaseConnection();

  res.json({
    success: true,
    data: healthData
  });
};

// Error metrics collection
const errorMetrics = {
  total: 0,
  byType: {},
  byStatusCode: {},
  byPath: {}
};

const collectErrorMetrics = (error, req) => {
  errorMetrics.total++;
  
  // Count by error type
  const type = error.type || 'UNKNOWN';
  errorMetrics.byType[type] = (errorMetrics.byType[type] || 0) + 1;
  
  // Count by status code
  const statusCode = error.statusCode || 500;
  errorMetrics.byStatusCode[statusCode] = (errorMetrics.byStatusCode[statusCode] || 0) + 1;
  
  // Count by path
  const path = req.path;
  errorMetrics.byPath[path] = (errorMetrics.byPath[path] || 0) + 1;
};

// Metrics endpoint
const getErrorMetrics = (req, res) => {
  res.json({
    success: true,
    data: errorMetrics
  });
};

// Error notification system (implement based on your needs)
const sendErrorNotification = async (error, req) => {
  // Only send notifications for critical errors
  if (error.statusCode >= 500 && error.isOperational === false) {
    // Implement notification logic (email, Slack, etc.)
    logger.error('Critical error notification sent', {
      error: error.message,
      path: req.path,
      userId: req.user?.id
    });
  }
};

// Enhanced error handler with metrics and notifications
const enhancedErrorHandler = (error, req, res, next) => {
  // Collect metrics
  collectErrorMetrics(error, req);
  
  // Send notifications for critical errors
  sendErrorNotification(error, req).catch(notificationError => {
    logger.error('Failed to send error notification', notificationError);
  });
  
  // Call main error handler
  errorHandler(error, req, res, next);
};

// Request timeout handler
const timeoutHandler = (timeout = 30000) => {
  return (req, res, next) => {
    res.setTimeout(timeout, () => {
      const error = new AppError('Request timeout', 408, ERROR_TYPES.INTERNAL_ERROR);
      next(error);
    });
    next();
  };
};

module.exports = {
  // Error classes
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  FileError,
  DatabaseError,
  ExternalAPIError,
  
  // Middleware
  errorHandler: enhancedErrorHandler,
  notFoundHandler,
  asyncHandler,
  timeoutHandler,
  
  // Utilities
  handleUnhandledRejection,
  handleUncaughtException,
  healthCheck,
  getErrorMetrics,
  
  // Constants
  ERROR_TYPES,
  
  // Logger
  logger
};
