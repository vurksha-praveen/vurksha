const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
require('dotenv').config();

// Import middleware
const { setupSecurity } = require('./middleware/security');
const { initializeRedis, memoryMonitor, collectMetrics } = require('./middleware/performance');
const { errorHandler, notFoundHandler, handleUnhandledRejection, handleUncaughtException, logger } = require('./middleware/enhancedErrorHandler');
const { scheduleCleanup } = require('./middleware/fileHandler');

// Import routes
const enhancedAdminRoutes = require('./routes/enhancedAdmin');
const { refreshTokenEndpoint, logoutEndpoint, getActiveSessions, terminateSession } = require('./middleware/enhancedAuth');
const { getPerformanceMetrics } = require('./middleware/performance');
const { getErrorMetrics, healthCheck } = require('./middleware/enhancedErrorHandler');

// Import documentation
const { specs, swaggerUi, swaggerOptions } = require('./docs/swagger');

const app = express();

// Set up global error handlers
handleUnhandledRejection();
handleUncaughtException();

// Trust proxy for accurate IP addresses
app.set('trust proxy', 1);

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'vurksha-session-secret-key',
  resave: false,
  saveUninitialized: false,
  store: process.env.MONGODB_URI ? MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    touchAfter: 24 * 3600 // lazy session update
  }) : undefined,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: 'strict'
  },
  name: 'vurksha.sid' // Custom session name
}));

// Generate CSRF token for new sessions
app.use((req, res, next) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = require('crypto').randomBytes(32).toString('hex');
  }
  next();
});

// Setup security middleware (CORS, helmet, rate limiting, etc.)
setupSecurity(app);

// Performance monitoring
app.use(collectMetrics);

// Initialize Redis cache
initializeRedis().catch(err => {
  logger.warn('Redis initialization failed, using memory cache:', err.message);
});

// Start memory monitoring
memoryMonitor();

// Start file cleanup scheduler
scheduleCleanup();

// API Documentation
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(specs, swaggerOptions));

// Serve OpenAPI spec as JSON
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(specs);
});

// Health check endpoint
app.get('/health', healthCheck);

// CSRF token endpoint
app.get('/api/csrf-token', (req, res) => {
  res.json({
    success: true,
    csrfToken: req.session.csrfToken
  });
});

// Authentication endpoints
app.post('/api/auth/refresh', refreshTokenEndpoint);
app.post('/api/auth/logout', logoutEndpoint);
app.get('/api/auth/sessions', getActiveSessions);
app.delete('/api/auth/sessions/:sessionId', terminateSession);

// Monitoring endpoints
app.get('/api/metrics/performance', getPerformanceMetrics);
app.get('/api/metrics/errors', getErrorMetrics);

// File serving with security
app.use('/uploads/:directory/:filename', require('./middleware/fileHandler').serveFile);

// API routes
app.use('/api/admin', enhancedAdminRoutes);

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Graceful shutdown
const gracefulShutdown = (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  server.close(() => {
    logger.info('HTTP server closed');
    
    // Close database connections, Redis, etc.
    process.exit(0);
  });
  
  // Force close after 30 seconds
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 30000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`API Documentation: http://localhost:${PORT}/api-docs`);
  logger.info(`Health Check: http://localhost:${PORT}/health`);
});

// Handle server errors
server.on('error', (error) => {
  if (error.syscall !== 'listen') {
    throw error;
  }

  const bind = typeof PORT === 'string' ? 'Pipe ' + PORT : 'Port ' + PORT;

  switch (error.code) {
    case 'EACCES':
      logger.error(`${bind} requires elevated privileges`);
      process.exit(1);
      break;
    case 'EADDRINUSE':
      logger.error(`${bind} is already in use`);
      process.exit(1);
      break;
    default:
      throw error;
  }
});

module.exports = app;
