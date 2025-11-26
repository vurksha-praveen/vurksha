const redis = require('redis');
const NodeCache = require('node-cache');
const compression = require('compression');
const { promisify } = require('util');

// In-memory cache fallback
const memoryCache = new NodeCache({
  stdTTL: 600, // 10 minutes default
  checkperiod: 120, // Check for expired keys every 2 minutes
  useClones: false
});

// Redis client setup
let redisClient = null;
let isRedisConnected = false;

const initializeRedis = async () => {
  try {
    if (process.env.REDIS_URL) {
      redisClient = redis.createClient({
        url: process.env.REDIS_URL,
        retry_strategy: (options) => {
          if (options.error && options.error.code === 'ECONNREFUSED') {
            console.warn('Redis server refused connection');
            return new Error('Redis server refused connection');
          }
          if (options.total_retry_time > 1000 * 60 * 60) {
            return new Error('Redis retry time exhausted');
          }
          if (options.attempt > 10) {
            return undefined;
          }
          return Math.min(options.attempt * 100, 3000);
        }
      });

      redisClient.on('connect', () => {
        console.log('Redis connected successfully');
        isRedisConnected = true;
      });

      redisClient.on('error', (err) => {
        console.warn('Redis error:', err.message);
        isRedisConnected = false;
      });

      await redisClient.connect();
    }
  } catch (error) {
    console.warn('Redis initialization failed, using memory cache:', error.message);
    isRedisConnected = false;
  }
};

// Cache interface that works with both Redis and memory cache
const cache = {
  async get(key) {
    try {
      if (isRedisConnected && redisClient) {
        const value = await redisClient.get(key);
        return value ? JSON.parse(value) : null;
      } else {
        return memoryCache.get(key) || null;
      }
    } catch (error) {
      console.warn('Cache get error:', error.message);
      return null;
    }
  },

  async set(key, value, ttl = 600) {
    try {
      if (isRedisConnected && redisClient) {
        await redisClient.setEx(key, ttl, JSON.stringify(value));
      } else {
        memoryCache.set(key, value, ttl);
      }
      return true;
    } catch (error) {
      console.warn('Cache set error:', error.message);
      return false;
    }
  },

  async del(key) {
    try {
      if (isRedisConnected && redisClient) {
        await redisClient.del(key);
      } else {
        memoryCache.del(key);
      }
      return true;
    } catch (error) {
      console.warn('Cache delete error:', error.message);
      return false;
    }
  },

  async flush() {
    try {
      if (isRedisConnected && redisClient) {
        await redisClient.flushAll();
      } else {
        memoryCache.flushAll();
      }
      return true;
    } catch (error) {
      console.warn('Cache flush error:', error.message);
      return false;
    }
  },

  async exists(key) {
    try {
      if (isRedisConnected && redisClient) {
        return await redisClient.exists(key) === 1;
      } else {
        return memoryCache.has(key);
      }
    } catch (error) {
      console.warn('Cache exists error:', error.message);
      return false;
    }
  }
};

// Cache key generators
const cacheKeys = {
  product: (id) => `product:${id}`,
  products: (query) => `products:${Buffer.from(JSON.stringify(query)).toString('base64')}`,
  user: (id) => `user:${id}`,
  order: (id) => `order:${id}`,
  orders: (userId, query) => `orders:${userId}:${Buffer.from(JSON.stringify(query)).toString('base64')}`,
  category: (slug) => `category:${slug}`,
  categories: () => 'categories:all',
  stats: (type, period) => `stats:${type}:${period}`,
  search: (query) => `search:${Buffer.from(query).toString('base64')}`
};

// Caching middleware
const cacheMiddleware = (options = {}) => {
  const {
    ttl = 600, // 10 minutes default
    keyGenerator = null,
    condition = null,
    vary = []
  } = options;

  return async (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Skip caching if condition is not met
    if (condition && !condition(req)) {
      return next();
    }

    // Generate cache key
    let cacheKey;
    if (keyGenerator) {
      cacheKey = keyGenerator(req);
    } else {
      const baseKey = `${req.method}:${req.path}`;
      const queryKey = Object.keys(req.query).length > 0 ? 
        `:${Buffer.from(JSON.stringify(req.query)).toString('base64')}` : '';
      const varyKey = vary.length > 0 ? 
        `:${vary.map(header => req.headers[header] || '').join(':')}` : '';
      cacheKey = `${baseKey}${queryKey}${varyKey}`;
    }

    try {
      // Try to get from cache
      const cachedData = await cache.get(cacheKey);
      
      if (cachedData) {
        // Set cache headers
        res.set({
          'X-Cache': 'HIT',
          'X-Cache-Key': cacheKey,
          'Cache-Control': `public, max-age=${ttl}`
        });
        
        return res.json(cachedData);
      }

      // Cache miss - intercept response
      const originalJson = res.json;
      res.json = function(data) {
        // Only cache successful responses
        if (res.statusCode === 200 && data.success !== false) {
          cache.set(cacheKey, data, ttl).catch(err => {
            console.warn('Failed to cache response:', err.message);
          });
        }
        
        // Set cache headers
        res.set({
          'X-Cache': 'MISS',
          'X-Cache-Key': cacheKey,
          'Cache-Control': `public, max-age=${ttl}`
        });
        
        originalJson.call(this, data);
      };

      next();
    } catch (error) {
      console.warn('Cache middleware error:', error.message);
      next();
    }
  };
};

// Cache invalidation middleware
const invalidateCache = (patterns) => {
  return async (req, res, next) => {
    const originalJson = res.json;
    
    res.json = function(data) {
      // Only invalidate on successful operations
      if (res.statusCode < 400) {
        const invalidationPromises = patterns.map(async (pattern) => {
          try {
            if (typeof pattern === 'function') {
              const keys = pattern(req, data);
              if (Array.isArray(keys)) {
                await Promise.all(keys.map(key => cache.del(key)));
              } else {
                await cache.del(keys);
              }
            } else {
              await cache.del(pattern);
            }
          } catch (error) {
            console.warn('Cache invalidation error:', error.message);
          }
        });
        
        Promise.all(invalidationPromises).catch(err => {
          console.warn('Failed to invalidate cache:', err.message);
        });
      }
      
      originalJson.call(this, data);
    };
    
    next();
  };
};

// Response compression middleware
const compressionMiddleware = compression({
  filter: (req, res) => {
    // Don't compress if client doesn't support it
    if (req.headers['x-no-compression']) {
      return false;
    }
    
    // Don't compress small responses
    const contentLength = res.get('Content-Length');
    if (contentLength && parseInt(contentLength) < 1024) {
      return false;
    }
    
    return compression.filter(req, res);
  },
  level: 6, // Compression level (1-9)
  threshold: 1024, // Only compress if response is larger than 1KB
});

// Request/Response timing middleware
const timingMiddleware = (req, res, next) => {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    res.set('X-Response-Time', `${duration}ms`);
    
    // Log slow requests
    if (duration > 1000) {
      console.warn('Slow request detected:', {
        method: req.method,
        path: req.path,
        duration: `${duration}ms`,
        userId: req.user?.id
      });
    }
  });
  
  next();
};

// Memory usage monitoring
const memoryMonitor = () => {
  setInterval(() => {
    const usage = process.memoryUsage();
    const usageInMB = {
      rss: Math.round(usage.rss / 1024 / 1024),
      heapTotal: Math.round(usage.heapTotal / 1024 / 1024),
      heapUsed: Math.round(usage.heapUsed / 1024 / 1024),
      external: Math.round(usage.external / 1024 / 1024)
    };
    
    // Log if memory usage is high
    if (usageInMB.heapUsed > 500) { // 500MB threshold
      console.warn('High memory usage detected:', usageInMB);
    }
    
    // Clear memory cache if usage is too high
    if (usageInMB.heapUsed > 800) { // 800MB threshold
      memoryCache.flushAll();
      console.log('Memory cache cleared due to high usage');
    }
  }, 60000); // Check every minute
};

// Database query optimization helpers
const queryOptimizer = {
  // Pagination helper
  paginate: (page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    return { skip, limit: Math.min(limit, 100) }; // Max 100 items per page
  },
  
  // Field selection helper
  selectFields: (fields) => {
    if (!fields) return {};
    return fields.split(',').reduce((acc, field) => {
      acc[field.trim()] = 1;
      return acc;
    }, {});
  },
  
  // Sort helper
  parseSort: (sort) => {
    if (!sort) return { createdAt: -1 };
    
    const sortObj = {};
    sort.split(',').forEach(field => {
      if (field.startsWith('-')) {
        sortObj[field.substring(1)] = -1;
      } else {
        sortObj[field] = 1;
      }
    });
    
    return sortObj;
  }
};

// Performance metrics collection
const performanceMetrics = {
  requests: {
    total: 0,
    byMethod: {},
    byPath: {},
    byStatusCode: {}
  },
  responseTime: {
    total: 0,
    count: 0,
    average: 0,
    min: Infinity,
    max: 0
  },
  cache: {
    hits: 0,
    misses: 0,
    hitRate: 0
  }
};

const collectMetrics = (req, res, next) => {
  const startTime = Date.now();
  
  // Count request
  performanceMetrics.requests.total++;
  performanceMetrics.requests.byMethod[req.method] = 
    (performanceMetrics.requests.byMethod[req.method] || 0) + 1;
  performanceMetrics.requests.byPath[req.path] = 
    (performanceMetrics.requests.byPath[req.path] || 0) + 1;
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    
    // Update response time metrics
    performanceMetrics.responseTime.total += duration;
    performanceMetrics.responseTime.count++;
    performanceMetrics.responseTime.average = 
      performanceMetrics.responseTime.total / performanceMetrics.responseTime.count;
    performanceMetrics.responseTime.min = Math.min(performanceMetrics.responseTime.min, duration);
    performanceMetrics.responseTime.max = Math.max(performanceMetrics.responseTime.max, duration);
    
    // Count status codes
    performanceMetrics.requests.byStatusCode[res.statusCode] = 
      (performanceMetrics.requests.byStatusCode[res.statusCode] || 0) + 1;
    
    // Count cache hits/misses
    const cacheStatus = res.get('X-Cache');
    if (cacheStatus === 'HIT') {
      performanceMetrics.cache.hits++;
    } else if (cacheStatus === 'MISS') {
      performanceMetrics.cache.misses++;
    }
    
    // Calculate cache hit rate
    const totalCacheRequests = performanceMetrics.cache.hits + performanceMetrics.cache.misses;
    if (totalCacheRequests > 0) {
      performanceMetrics.cache.hitRate = 
        (performanceMetrics.cache.hits / totalCacheRequests * 100).toFixed(2);
    }
  });
  
  next();
};

// Performance metrics endpoint
const getPerformanceMetrics = (req, res) => {
  const memoryUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();
  
  res.json({
    success: true,
    data: {
      ...performanceMetrics,
      system: {
        uptime: process.uptime(),
        memory: {
          rss: Math.round(memoryUsage.rss / 1024 / 1024),
          heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024),
          heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024),
          external: Math.round(memoryUsage.external / 1024 / 1024)
        },
        cpu: {
          user: cpuUsage.user,
          system: cpuUsage.system
        }
      },
      cache: {
        ...performanceMetrics.cache,
        type: isRedisConnected ? 'redis' : 'memory',
        connected: isRedisConnected
      }
    }
  });
};

module.exports = {
  initializeRedis,
  cache,
  cacheKeys,
  cacheMiddleware,
  invalidateCache,
  compressionMiddleware,
  timingMiddleware,
  memoryMonitor,
  queryOptimizer,
  collectMetrics,
  getPerformanceMetrics
};
