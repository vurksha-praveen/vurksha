const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const { promisify } = require('util');

// Session store (in production, use Redis or database)
const activeSessions = new Map();
const refreshTokens = new Map();

// Permission definitions
const PERMISSIONS = {
  // Product permissions
  'products:read': 'Read products',
  'products:write': 'Create/update products',
  'products:delete': 'Delete products',
  
  // Order permissions
  'orders:read': 'Read orders',
  'orders:write': 'Update orders',
  'orders:delete': 'Cancel orders',
  
  // User permissions
  'users:read': 'Read user data',
  'users:write': 'Update user data',
  'users:delete': 'Delete users',
  
  // Admin permissions
  'admin:dashboard': 'Access admin dashboard',
  'admin:analytics': 'View analytics',
  'admin:settings': 'Modify system settings',
  
  // System permissions
  'system:backup': 'Create backups',
  'system:logs': 'View system logs',
  'system:maintenance': 'Perform maintenance'
};

// Role-based permissions
const ROLE_PERMISSIONS = {
  'user': [
    'products:read'
  ],
  'admin': [
    'products:read', 'products:write', 'products:delete',
    'orders:read', 'orders:write',
    'users:read', 'users:write',
    'admin:dashboard', 'admin:analytics'
  ],
  'super_admin': Object.keys(PERMISSIONS),
  'moderator': [
    'products:read', 'products:write',
    'orders:read', 'orders:write',
    'users:read',
    'admin:dashboard'
  ]
};

// Token configuration
const TOKEN_CONFIG = {
  access: {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    secret: process.env.JWT_ACCESS_SECRET || 'access-secret-key'
  },
  refresh: {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret-key'
  }
};

// Generate secure tokens
const generateTokens = async (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    permissions: ROLE_PERMISSIONS[user.role] || [],
    sessionId: crypto.randomUUID()
  };

  const accessToken = jwt.sign(payload, TOKEN_CONFIG.access.secret, {
    expiresIn: TOKEN_CONFIG.access.expiresIn,
    issuer: 'vurksha-api',
    audience: 'vurksha-client'
  });

  const refreshToken = jwt.sign(
    { id: user.id, sessionId: payload.sessionId },
    TOKEN_CONFIG.refresh.secret,
    {
      expiresIn: TOKEN_CONFIG.refresh.expiresIn,
      issuer: 'vurksha-api',
      audience: 'vurksha-client'
    }
  );

  // Store session
  activeSessions.set(payload.sessionId, {
    userId: user.id,
    createdAt: new Date(),
    lastActivity: new Date(),
    userAgent: null,
    ipAddress: null
  });

  // Store refresh token
  refreshTokens.set(refreshToken, {
    userId: user.id,
    sessionId: payload.sessionId,
    createdAt: new Date()
  });

  return { accessToken, refreshToken, sessionId: payload.sessionId };
};

// Verify and decode token
const verifyToken = async (token, secret) => {
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('TOKEN_EXPIRED');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('TOKEN_INVALID');
    } else {
      throw new Error('TOKEN_ERROR');
    }
  }
};

// Enhanced authentication middleware
const enhancedAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access token required',
        code: 'TOKEN_MISSING'
      });
    }

    const token = authHeader.substring(7);
    
    // Verify access token
    const decoded = await verifyToken(token, TOKEN_CONFIG.access.secret);
    
    // Check if session is still active
    const session = activeSessions.get(decoded.sessionId);
    if (!session) {
      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid',
        code: 'SESSION_INVALID'
      });
    }

    // Update last activity
    session.lastActivity = new Date();
    session.userAgent = req.headers['user-agent'];
    session.ipAddress = req.ip;

    // Check session timeout (24 hours of inactivity)
    const sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours
    if (Date.now() - session.lastActivity.getTime() > sessionTimeout) {
      activeSessions.delete(decoded.sessionId);
      return res.status(401).json({
        success: false,
        message: 'Session timed out due to inactivity',
        code: 'SESSION_TIMEOUT'
      });
    }

    // Attach user info to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      permissions: decoded.permissions,
      sessionId: decoded.sessionId
    };

    // Log authentication for audit
    console.log(`Auth: User ${decoded.id} (${decoded.role}) accessed ${req.method} ${req.path}`);

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    
    let message = 'Authentication failed';
    let code = 'AUTH_ERROR';
    
    if (error.message === 'TOKEN_EXPIRED') {
      message = 'Access token expired';
      code = 'TOKEN_EXPIRED';
    } else if (error.message === 'TOKEN_INVALID') {
      message = 'Invalid access token';
      code = 'TOKEN_INVALID';
    }

    res.status(401).json({
      success: false,
      message,
      code
    });
  }
};

// Permission-based authorization middleware
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    if (!req.user.permissions.includes(permission)) {
      console.warn(`Access denied: User ${req.user.id} lacks permission ${permission}`);
      return res.status(403).json({
        success: false,
        message: `Insufficient permissions. Required: ${permission}`,
        code: 'PERMISSION_DENIED',
        required: permission
      });
    }

    next();
  };
};

// Role-based authorization middleware
const requireRole = (roles) => {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      console.warn(`Access denied: User ${req.user.id} has role ${req.user.role}, required: ${allowedRoles.join(', ')}`);
      return res.status(403).json({
        success: false,
        message: `Insufficient role. Required: ${allowedRoles.join(' or ')}`,
        code: 'ROLE_DENIED',
        required: allowedRoles
      });
    }

    next();
  };
};

// Token refresh endpoint
const refreshTokenEndpoint = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token required',
        code: 'REFRESH_TOKEN_MISSING'
      });
    }

    // Verify refresh token
    const decoded = await verifyToken(refreshToken, TOKEN_CONFIG.refresh.secret);
    
    // Check if refresh token exists and is valid
    const tokenData = refreshTokens.get(refreshToken);
    if (!tokenData || tokenData.userId !== decoded.id) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
        code: 'REFRESH_TOKEN_INVALID'
      });
    }

    // Check if session is still active
    const session = activeSessions.get(decoded.sessionId);
    if (!session) {
      refreshTokens.delete(refreshToken);
      return res.status(401).json({
        success: false,
        message: 'Session no longer active',
        code: 'SESSION_INACTIVE'
      });
    }

    // Generate new tokens (this would typically fetch user from database)
    const user = {
      id: decoded.id,
      email: req.user?.email || 'user@example.com', // In real app, fetch from DB
      role: req.user?.role || 'user'
    };

    const tokens = await generateTokens(user);
    
    // Remove old refresh token
    refreshTokens.delete(refreshToken);

    res.json({
      success: true,
      message: 'Tokens refreshed successfully',
      data: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: TOKEN_CONFIG.access.expiresIn
      }
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    
    let message = 'Token refresh failed';
    let code = 'REFRESH_ERROR';
    
    if (error.message === 'TOKEN_EXPIRED') {
      message = 'Refresh token expired';
      code = 'REFRESH_TOKEN_EXPIRED';
    } else if (error.message === 'TOKEN_INVALID') {
      message = 'Invalid refresh token';
      code = 'REFRESH_TOKEN_INVALID';
    }

    res.status(401).json({
      success: false,
      message,
      code
    });
  }
};

// Logout endpoint
const logoutEndpoint = async (req, res) => {
  try {
    const { sessionId } = req.user;
    
    // Remove session
    activeSessions.delete(sessionId);
    
    // Remove all refresh tokens for this session
    for (const [token, data] of refreshTokens.entries()) {
      if (data.sessionId === sessionId) {
        refreshTokens.delete(token);
      }
    }

    console.log(`Logout: User ${req.user.id} session ${sessionId} terminated`);

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
};

// Get active sessions
const getActiveSessions = (req, res) => {
  const userSessions = Array.from(activeSessions.entries())
    .filter(([_, session]) => session.userId === req.user.id)
    .map(([sessionId, session]) => ({
      sessionId,
      createdAt: session.createdAt,
      lastActivity: session.lastActivity,
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      current: sessionId === req.user.sessionId
    }));

  res.json({
    success: true,
    data: userSessions
  });
};

// Terminate session
const terminateSession = (req, res) => {
  const { sessionId } = req.params;
  const session = activeSessions.get(sessionId);
  
  if (!session || session.userId !== req.user.id) {
    return res.status(404).json({
      success: false,
      message: 'Session not found'
    });
  }

  // Don't allow terminating current session
  if (sessionId === req.user.sessionId) {
    return res.status(400).json({
      success: false,
      message: 'Cannot terminate current session'
    });
  }

  activeSessions.delete(sessionId);
  
  // Remove refresh tokens for this session
  for (const [token, data] of refreshTokens.entries()) {
    if (data.sessionId === sessionId) {
      refreshTokens.delete(token);
    }
  }

  res.json({
    success: true,
    message: 'Session terminated successfully'
  });
};

// Audit logging middleware
const auditLog = (action) => {
  return (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log the action
      const logEntry = {
        timestamp: new Date().toISOString(),
        userId: req.user?.id,
        userRole: req.user?.role,
        action,
        method: req.method,
        path: req.path,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        statusCode: res.statusCode,
        success: res.statusCode < 400
      };
      
      console.log('AUDIT:', JSON.stringify(logEntry));
      
      // In production, save to database or audit service
      // await saveAuditLog(logEntry);
      
      originalSend.call(this, data);
    };
    
    next();
  };
};

module.exports = {
  enhancedAuth,
  requirePermission,
  requireRole,
  generateTokens,
  refreshTokenEndpoint,
  logoutEndpoint,
  getActiveSessions,
  terminateSession,
  auditLog,
  PERMISSIONS,
  ROLE_PERMISSIONS
};
