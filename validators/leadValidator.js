const { body } = require('express-validator');

const submitValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required. Please provide your name.')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long. Please provide your full name.')
    .isLength({ max: 255 })
    .withMessage('Name cannot exceed 255 characters. Please provide a shorter name.')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes. Please remove any special characters or numbers.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required. Please provide your email address.')
    .isEmail()
    .withMessage('Please provide a valid email address in the format: example@domain.com')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email address cannot exceed 255 characters. Please provide a shorter email address.'),
  body('phone_number')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required. Please provide your phone number.')
    .matches(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .withMessage('Please provide a valid phone number. Accepted formats include: 1234567890, +1-234-567-8900, (123) 456-7890'),
  body('course_interest')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Course interest cannot exceed 500 characters. Please provide a shorter description.'),
];

const claimValidator = [
  body('lead_id')
    .notEmpty()
    .withMessage('Lead ID is required. Please provide the ID of the lead you want to claim.')
    .isInt({ min: 1 })
    .withMessage('Lead ID must be a valid positive integer (whole number greater than 0). Please provide a valid lead ID.'),
  body('user_id')
    .optional()
    .custom((value) => {
      if (value !== undefined) {
        throw new Error('User ID should not be provided in the request. It is automatically fetched from your authentication token.');
      }
      return true;
    }),
];

module.exports = {
  submitValidator,
  claimValidator,
};




