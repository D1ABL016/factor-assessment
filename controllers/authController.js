const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { sendSuccess } = require('../utils/response');
const { ValidationError, AuthenticationError, NotFoundError, DatabaseError } = require('../utils/errors');
const config = require('../config/env');

const generateToken = (userId) => {
  try {
    return jwt.sign(
      { userId },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  } catch (error) {
    throw new DatabaseError('Failed to generate authentication token. Please try again later.');
  }
};

const authController = {
  // Register a new user
  async register(req, res, next) {
    try {
      const { email, password, name } = req.body;

      // Check if user already exists
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        throw new ValidationError(
          'An account with this email address already exists. Please use a different email address or try logging in instead.',
          [{
            field: 'email',
            message: 'This email is already registered. Please use a different email or try logging in.',
            value: email,
          }]
        );
      }

      // Create user
      let user;
      try {
        user = await User.create({ email, password, name });
      } catch (error) {
        // Handle database errors
        if (error.code === '23505') {
          throw new ValidationError(
            'An account with this email address already exists. Please use a different email address.',
            [{
              field: 'email',
              message: 'This email is already registered',
              value: email,
            }]
          );
        }
        throw new DatabaseError('Failed to create user account. Please check your input and try again. If the problem persists, contact support.');
      }

      // Generate token
      const token = generateToken(user.id);

      sendSuccess(res, {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      }, 'User registered successfully', 201);
    } catch (error) {
      // Re-throw custom errors as-is
      if (error.statusCode) {
        throw error;
      }
      // Wrap unexpected errors
      throw new DatabaseError('An error occurred while registering your account. Please try again later or contact support if the problem persists.');
    }
  },

  // Login user
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Find user
      let user;
      try {
        user = await User.findByEmail(email);
      } catch (error) {
        throw new DatabaseError('An error occurred while processing your login request. Please try again later.');
      }

      if (!user) {
        throw new AuthenticationError(
          'The email address or password you entered is incorrect. Please check your credentials and try again.',
          [{
            field: 'email',
            message: 'No account found with this email address',
          }, {
            field: 'password',
            message: 'Invalid password',
          }]
        );
      }

      // Verify password
      let isPasswordValid;
      try {
        isPasswordValid = await User.verifyPassword(password, user.password);
      } catch (error) {
        throw new DatabaseError('An error occurred while verifying your password. Please try again later.');
      }

      if (!isPasswordValid) {
        throw new AuthenticationError(
          'The email address or password you entered is incorrect. Please check your credentials and try again.',
          [{
            field: 'password',
            message: 'The password you entered is incorrect',
          }]
        );
      }

      // Generate token
      const token = generateToken(user.id);

      sendSuccess(res, {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      }, 'Login successful');
    } catch (error) {
      // Re-throw custom errors as-is
      if (error.statusCode) {
        throw error;
      }
      // Wrap unexpected errors
      throw new DatabaseError('An error occurred while processing your login request. Please try again later.');
    }
  },

  // Get current user profile
  async getProfile(req, res, next) {
    try {
      let user;
      try {
        user = await User.findById(req.userId);
      } catch (error) {
        throw new DatabaseError('An error occurred while retrieving your profile. Please try again later.');
      }
      
      if (!user) {
        throw new NotFoundError(
          'Your user account could not be found. Please log out and log in again. If the problem persists, contact support.'
        );
      }

      sendSuccess(res, {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          created_at: user.created_at,
        },
      }, 'Profile retrieved successfully');
    } catch (error) {
      // Re-throw custom errors as-is
      if (error.statusCode) {
        throw error;
      }
      // Wrap unexpected errors
      throw new DatabaseError('An error occurred while retrieving your profile. Please try again later.');
    }
  },
};

module.exports = authController;

