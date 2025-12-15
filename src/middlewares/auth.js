const { verifyToken } = require('../shared/utils/jwt');
const { AppError } = require('./errorHandler');
const User = require('../modules/auth/models/User');

/**
 * Authentication middleware
 */
const auth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Access denied. No token provided.', 401);
    }

    const token = authHeader.replace('Bearer ', '');
    const decoded = verifyToken(token);
    
    const user = await User.findById(decoded.userId).select('-password');
    if (!user || !user.isActive) {
      throw new AppError('User not found or inactive', 401);
    }

    req.user = {
      userId: user._id,
      email: user.email,
      role: user.role,
      ...decoded
    };

    next();
  } catch (error) {
    next(new AppError('Invalid token', 401));
  }
};

/**
 * Role-based authorization middleware
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Access denied. Insufficient permissions.', 403));
    }
    next();
  };
};

/**
 * Module-specific authorization
 */
const moduleAuth = (module) => {
  const moduleRoles = {
    food: ['user', 'vendor', 'driver', 'admin'],
    cab: ['user', 'driver', 'admin'],
    doctor: ['user', 'doctor', 'admin'],
    lab: ['user', 'lab', 'admin'],
    medicine: ['user', 'pharmacy', 'admin'],
    hotel: ['user', 'hotel', 'admin'],
    homeServices: ['user', 'service_provider', 'admin'],
    travel: ['user', 'admin'],
    admin: ['admin']
  };

  return (req, res, next) => {
    const allowedRoles = moduleRoles[module];
    if (!allowedRoles || !allowedRoles.includes(req.user.role)) {
      return next(new AppError(`Access denied for ${module} module`, 403));
    }
    next();
  };
};

module.exports = {
  auth,
  authorize,
  moduleAuth
};