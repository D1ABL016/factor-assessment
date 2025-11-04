const { AppError } = require('../utils/errors');
const config = require('../config/env');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  if (config.nodeEnv === 'development') {
    console.error('Error:', err);
  } else {
    console.error('Error:', err.message);
  }

  // Mongoose bad ObjectId (not needed for PostgreSQL but kept for consistency)
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = new AppError(message, 404);
  }

  // PostgreSQL duplicate key error
  if (err.code === '23505') {
    const message = 'Duplicate field value entered';
    error = new AppError(message, 400);
  }

  // PostgreSQL validation error
  if (err.code === '23502') {
    const message = 'Missing required field';
    error = new AppError(message, 400);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = new AppError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = new AppError(message, 401);
  }

  // Validation errors from express-validator
  if (err.errors && Array.isArray(err.errors)) {
    const message = 'Validation failed';
    error = new AppError(message, 400);
    error.errors = err.errors;
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error',
    ...(error.errors && { errors: error.errors }),
    ...(config.nodeEnv === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;




