const { body, validationResult } = require('express-validator');

// Validation error handler
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// Register validation
const validateRegister = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('name')
    .notEmpty()
    .withMessage('Name is required'),
  body('role')
    .optional()
    .isIn(['customer', 'provider'])
    .withMessage('Role must be either customer or provider'),
  validate
];

// Login validation
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validate
];

// Booking validation
const validateBooking = [
  body('providerId')
    .notEmpty()
    .withMessage('Provider ID is required'),
  body('serviceType')
    .notEmpty()
    .withMessage('Service type is required'),
  body('scheduledDate')
    .notEmpty()
    .withMessage('Scheduled date is required'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive number'),
  validate
];

// Review validation
const validateReview = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Comment must not exceed 500 characters'),
  validate
];

module.exports = {
  validateRegister,
  validateLogin,
  validateBooking,
  validateReview
};