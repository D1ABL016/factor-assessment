const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticateToken = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const { handleValidationErrors } = require('../middleware/validation');
const { registerValidator, loginValidator } = require('../validators/authValidator');

// Public routes
router.post('/register', registerValidator, handleValidationErrors, asyncHandler(authController.register));
router.post('/login', loginValidator, handleValidationErrors, asyncHandler(authController.login));

// Protected routes
router.get('/profile', authenticateToken, asyncHandler(authController.getProfile));

module.exports = router;

