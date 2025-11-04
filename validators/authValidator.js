const { body } = require('express-validator');

const registerValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required. Please provide your email address.')
    .isEmail()
    .withMessage('Please provide a valid email address in the format: example@domain.com')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email address cannot exceed 255 characters. Please provide a shorter email address.'),
  body('password')
    .notEmpty()
    .withMessage('Password is required. Please provide a password for your account.')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long. Please choose a longer password.')
    .isLength({ max: 128 })
    .withMessage('Password cannot exceed 128 characters. Please choose a shorter password.')
    .matches(/^(?=.*[a-z])/)
    .withMessage('Password must contain at least one lowercase letter (a-z).')
    .matches(/^(?=.*[A-Z])/)
    .withMessage('Password must contain at least one uppercase letter (A-Z).')
    .matches(/^(?=.*\d)/)
    .withMessage('Password must contain at least one number (0-9).'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long if provided.')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters. Please provide a shorter name.')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes.'),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required. Please provide your email address.')
    .isEmail()
    .withMessage('Please provide a valid email address in the format: example@domain.com')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required. Please provide your password to log in.'),
];

module.exports = {
  registerValidator,
  loginValidator,
};




