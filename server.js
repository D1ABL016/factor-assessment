const express = require('express');
const morgan = require('morgan');
require('dotenv').config();

// Load and validate environment variables first
const config = require('./config/env');
const db = require('./config/db');

// Import routes and controllers
const authRoutes = require('./routes/auth');
const leadRoutes = require('./routes/lead');
const authController = require('./controllers/authController');
const leadController = require('./controllers/leadController');

// Import middleware
const { helmetMiddleware, corsMiddleware, generalLimiter, authLimiter } = require('./middleware/security');
const authenticateToken = require('./middleware/auth');
const asyncHandler = require('./middleware/asyncHandler');
const errorHandler = require('./middleware/errorHandler');
const { handleValidationErrors } = require('./middleware/validation');
const { registerValidator, loginValidator } = require('./validators/authValidator');
const { submitValidator, claimValidator } = require('./validators/leadValidator');

// Import utilities
const { sendSuccess, sendError } = require('./utils/response');
const { NotFoundError } = require('./utils/errors');

const app = express();

// Security Middleware
app.use(helmetMiddleware);
app.use(corsMiddleware);

// Request logging
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use('/register', authLimiter);
app.use('/login', authLimiter);
app.use(generalLimiter);

// Database connection
db.connect()
  .then(() => {
    console.log('PostgreSQL database connected successfully');
  })
  .catch((error) => {
    console.error('Database connection error:', error);
    process.exit(1);
  });

// Health check route
app.get('/health', (req, res) => {
  sendSuccess(res, {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  }, 'Server is running');
});

// Public APIs as specified in requirements
app.post('/register', registerValidator, handleValidationErrors, asyncHandler(authController.register));
app.post('/login', loginValidator, handleValidationErrors, asyncHandler(authController.login));
app.post('/submit', submitValidator, handleValidationErrors, asyncHandler(leadController.submit));

// Authenticated APIs as specified in requirements
app.get('/leads', authenticateToken, asyncHandler(leadController.getLeads));
app.get('/my-leads', authenticateToken, asyncHandler(leadController.getMyLeads));
app.post('/claim', authenticateToken, claimValidator, handleValidationErrors, asyncHandler(leadController.claim));

// API routes (for organized routing - alternative endpoints)
app.use('/api/auth', authRoutes);
app.use('/api', leadRoutes);

// 404 handler
app.use((req, res, next) => {
  throw new NotFoundError(`Route ${req.originalUrl} not found`);
});

// Global error handler (must be last)
app.use(errorHandler);

// Graceful shutdown
const server = app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port} in ${config.nodeEnv} mode`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  console.log('SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    console.log('Process terminated!');
  });
});

// Handle SIGINT (Ctrl+C)
process.on('SIGINT', () => {
  console.log('SIGINT RECEIVED. Shutting down gracefully');
  server.close(() => {
    console.log('Process terminated!');
    process.exit(0);
  });
});

module.exports = app;

