const { AppError, DatabaseError, ValidationError } = require('../utils/errors');
const config = require('../config/env');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error with details
  if (config.nodeEnv === 'development') {
    console.error('Error Details:', {
      name: err.name,
      message: err.message,
      code: err.code,
      stack: err.stack,
    });
  } else {
    console.error('Error:', err.message);
  }

  // PostgreSQL duplicate key error (unique constraint violation)
  if (err.code === '23505') {
    const constraint = err.constraint || 'unique constraint';
    let message = 'This record already exists in the database';
    
    // Provide specific messages based on constraint
    if (err.constraint && err.constraint.includes('email')) {
      message = 'An account with this email address already exists. Please use a different email or try logging in.';
    } else if (err.constraint && err.constraint.includes('users')) {
      message = 'This user already exists. Please try logging in instead.';
    }
    
    error = new ValidationError(message, [{
      field: 'email',
      message: 'An account with this email already exists',
    }]);
  }

  // PostgreSQL not null violation (required field missing)
  if (err.code === '23502') {
    const column = err.column || 'field';
    const message = `The required field '${column}' cannot be empty. Please provide a value for this field.`;
    error = new ValidationError(message, [{
      field: column,
      message: `Field '${column}' is required and cannot be null`,
    }]);
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    const message = 'The referenced record does not exist. Please check your input and try again.';
    error = new ValidationError(message);
  }

  // PostgreSQL check constraint violation
  if (err.code === '23514') {
    const message = 'The provided data does not meet the required constraints. Please check your input and try again.';
    error = new ValidationError(message);
  }

  // PostgreSQL connection errors
  if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
    const message = 'Unable to connect to the database. Please check your database connection settings or contact support if the problem persists.';
    error = new DatabaseError(message);
  }

  // PostgreSQL timeout errors
  if (err.code === 'ETIMEDOUT') {
    const message = 'Database connection timed out. Please try again later or contact support if the problem persists.';
    error = new DatabaseError(message);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'The provided authentication token is invalid or malformed. Please log in again to get a new token.';
    error = new AppError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Your authentication token has expired. Please log in again to get a new token.';
    error = new AppError(message, 401);
  }

  // Validation errors from express-validator
  if (err.errors && Array.isArray(err.errors)) {
    const message = 'One or more validation errors occurred. Please check the errors below and correct your input.';
    error = new ValidationError(message, err.errors);
  }

  // Database query errors
  if (err.code && err.code.startsWith('23')) {
    const message = 'A database constraint was violated. Please check your input and ensure all required fields are provided correctly.';
    error = new ValidationError(message);
  }

  // Generic database errors
  if (err.code && err.code.startsWith('5') || err.code === 'P0001') {
    const message = 'An error occurred while processing your request in the database. Please try again or contact support if the problem persists.';
    error = new DatabaseError(message);
  }

  // Default error message for unknown errors
  const statusCode = error.statusCode || 500;
  const errorMessage = error.message || 'An unexpected error occurred. Please try again later or contact support if the problem persists.';

  res.status(statusCode).json({
    success: false,
    error: errorMessage,
    ...(error.errors && Array.isArray(error.errors) && error.errors.length > 0 && { errors: error.errors }),
    ...(config.nodeEnv === 'development' && {
      stack: err.stack,
      details: {
        name: err.name,
        code: err.code,
        constraint: err.constraint,
      },
    }),
  });
};

module.exports = errorHandler;




