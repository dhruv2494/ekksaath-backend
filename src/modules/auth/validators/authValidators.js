const { body, validationResult } = require('express-validator');

/**
 * Joi schema definitions (keeping exports for backward compatibility)
 */
exports.registerSchema = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email')
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email address'),
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid 10-digit Indian phone number'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(['user', 'vendor', 'driver', 'doctor', 'lab', 'hotel', 'service_provider', 'pharmacy', 'admin'])
    .withMessage('Invalid role'),
  // Optional role-specific fields
  body('businessName')
    .optional()
    .isLength({ min: 2 }).withMessage('Business name must be at least 2 characters'),
  body('licenseNumber')
    .optional()
    .isLength({ min: 5 }).withMessage('License number must be at least 5 characters'),
  body('specialization')
    .optional()
    .isLength({ min: 2 }).withMessage('Specialization must be at least 2 characters'),
  body('serviceType')
    .optional()
    .isIn(['electrician', 'plumber', 'cleaner', 'cook', 'maid', 'painter', 'pest_control'])
    .withMessage('Invalid service type')
];

exports.loginSchema = [
  body('email')
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email address'),
  body('password')
    .notEmpty().withMessage('Password is required')
];

exports.resetPasswordSchema = [
  body('email')
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email address'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

/**
 * Validation middleware
 */
exports.validate = (schemas) => {
  return async (req, res, next) => {
    // If schemas is not an array, make it one
    const validators = Array.isArray(schemas) ? schemas : [schemas];
    
    // Run all validators
    for (const validator of validators) {
      await validator.run(req);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(err => ({
          field: err.param,
          message: err.msg
        }))
      });
    }
    next();
  };
};

/**
 * @deprecated - Use registerSchema instead
 */
exports.sendOTPValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid 10-digit Indian phone number')
];

/**
 * @deprecated - Use registerSchema instead
 */
exports.signupValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid phone number'),
  body('otp')
    .notEmpty().withMessage('OTP is required')
    .isLength({ min: 4, max: 4 }).withMessage('OTP must be 4 digits'),
  body('name')
    .optional()
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email')
    .optional()
    .isEmail().withMessage('Invalid email address'),
  body('role')
    .optional()
    .isIn(['user', 'vendor', 'driver', 'doctor', 'lab', 'hotel', 'service_provider', 'pharmacy', 'admin'])
    .withMessage('Invalid role')
];

/**
 * @deprecated - Use loginSchema instead
 */
exports.loginValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid phone number'),
  body('otp')
    .notEmpty().withMessage('OTP is required')
    .isLength({ min: 4, max: 4 }).withMessage('OTP must be 4 digits')
];

/**
 * Update profile validation
 */
exports.updateProfileValidation = [
  body('name')
    .optional()
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email')
    .optional()
    .isEmail().withMessage('Invalid email address'),
  body('profilePicture')
    .optional()
    .isURL().withMessage('Invalid URL for profile picture')
];