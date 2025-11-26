require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
// const { createServer } = require('http');
// const { Server } = require('socket.io');

// Import routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const productRoutes = require('./routes/product.routes');
const orderRoutes = require('./routes/order.routes');
const farmerRoutes = require('./routes/farmer.routes');
const adminRoutes = require('./routes/admin.routes');
const deliveryRoutes = require('./routes/delivery.routes');
const announcementRoutes = require('./routes/announcement.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const uploadRoutes = require('./routes/upload.routes');
const comboRoutes = require('./routes/combo.routes');
const searchAnalyticsRoutes = require('./routes/searchAnalytics.routes');
const subscriptionRoutes = require('./routes/subscription.routes');
const { scheduleSubscriptionProgressCron } = require('./cron/subscriptionProgressCron');

// Import services
// const RealTimeDashboardService = require('./services/realTimeDashboard');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

const app = express();
// const server = createServer(app);
// const PORT = process.env.PORT || 5000;

// Socket.IO setup with CORS
// const io = new Server(server, {
//   cors: {
//     origin: process.env.CLIENT_URL || 'http://localhost:3000',
//     methods: ['GET', 'POST'],
//     credentials: false
//   },
//   pingTimeout: 60000,
//   pingInterval: 25000
// });

// Enable trust proxy so rate limiting and IP detection work with X-Forwarded-For
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: false, // Disable credentials to prevent cookie issues
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Cache-Control']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Body parsing middleware with header size limits
app.use(express.json({ 
  limit: '10mb',
  parameterLimit: 20,
  type: 'application/json'
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb',
  parameterLimit: 20
}));
app.use(cookieParser());

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Serve static files (images, uploads, etc.)
app.use('/images', express.static('public/images'));

// Database connection
console.log('🔄 Connecting to MongoDB...');
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // 5 second timeout
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully');

  // Initialize real-time dashboard service
  // const dashboardService = new RealTimeDashboardService(io);
  // dashboardService.start();

  // Make dashboard service accessible to routes
  // app.set('dashboardService', dashboardService);

  try {
    const cronTask = scheduleSubscriptionProgressCron();
    cronTask.start();
    console.log('✅ Subscription progress cron scheduled (daily at 3:00 AM IST)');
  } catch (cronError) {
    console.error('❌ Failed to schedule subscription progress cron:', cronError.message);
  }
})
.catch((err) => {
  console.error('❌ MongoDB Connection Error:', err.message);
  console.error('❌ Full error:', err);
  process.exit(1);
});

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Vurksha API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// Health check route (API-prefixed alias)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Vurksha API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/search', searchAnalyticsRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api', uploadRoutes);
app.use('/api/combos', comboRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Error handling middleware
app.use(errorHandler);

// Socket.IO connection handling
// io.on('connection', (socket) => {
//   console.log(`🔌 Admin connected: ${socket.id}`);

//   // Join admin room for real-time updates
//   socket.on('join-admin-dashboard', () => {
//     socket.join('admin-dashboard');
//     console.log(`👨‍💼 Admin joined dashboard room: ${socket.id}`);
//   });

//   // Handle admin actions
//   socket.on('admin-action', (data) => {
//     console.log('Admin action:', data);
//     // Broadcast to all admin clients
//     io.to('admin-dashboard').emit('admin-action-response', data);
//   });

//   socket.on('disconnect', () => {
//     console.log(`❌ Admin disconnected: ${socket.id}`);
//   });
// });

// Make io accessible to routes
// app.set('io', io);

// Start server with Socket.IO
// server.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
//   console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
//   console.log(`📡 API URL: http://localhost:${PORT}`);
//   console.log(`🔌 Socket.IO enabled for real-time updates`);
// });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`📡 API URL: http://localhost:${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  process.exit(1);
});

module.exports = app;
