const { body } = require('express-validator');

const submitValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('phone_number')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .withMessage('Please provide a valid phone number'),
  body('course_interest')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Course interest must be less than 500 characters'),
];

const claimValidator = [
  body('lead_id')
    .notEmpty()
    .withMessage('lead_id is required')
    .isInt({ min: 1 })
    .withMessage('lead_id must be a valid positive integer'),
];

module.exports = {
  submitValidator,
  claimValidator,
};




