const jwt = require('jsonwebtoken');

const adminAuth = (req, res, next) => {
  try {
    // Check if user is authenticated (should be set by auth middleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user has admin role
    const userRole = req.user.role || 'user';
    const allowedRoles = ['admin', 'super_admin'];

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required. Insufficient permissions.'
      });
    }

    // Check if user account is active
    if (req.user.status === 'inactive' || req.user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Account is inactive or suspended'
      });
    }

    // Log admin action for audit trail
    console.log(`Admin action: ${req.method} ${req.path} by user ${req.user.id} (${req.user.email})`);

    next();
  } catch (error) {
    console.error('Admin auth error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

module.exports = adminAuth;
