const express = require('express');
const router = express.Router();
const leadController = require('../controllers/leadController');
const authenticateToken = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const { handleValidationErrors } = require('../middleware/validation');
const { submitValidator, claimValidator } = require('../validators/leadValidator');

// Public route
router.post('/submit', submitValidator, handleValidationErrors, asyncHandler(leadController.submit));

// Protected routes
router.get('/leads', authenticateToken, asyncHandler(leadController.getLeads));
router.get('/my-leads', authenticateToken, asyncHandler(leadController.getMyLeads));
router.post('/claim', authenticateToken, claimValidator, handleValidationErrors, asyncHandler(leadController.claim));

module.exports = router;

