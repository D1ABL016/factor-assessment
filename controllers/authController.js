const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { sendSuccess } = require('../utils/response');
const { ValidationError, AuthenticationError, NotFoundError } = require('../utils/errors');
const config = require('../config/env');

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
};

const authController = {
  // Register a new user
  async register(req, res, next) {
    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      throw new ValidationError('User already exists with this email');
    }

    // Create user
    const user = await User.create({ email, password, name });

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
  },

  // Login user
  async login(req, res, next) {
    const { email, password } = req.body;

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await User.verifyPassword(password, user.password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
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
  },

  // Get current user profile
  async getProfile(req, res, next) {
    const user = await User.findById(req.userId);
    
    if (!user) {
      throw new NotFoundError('User not found');
    }

    sendSuccess(res, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.created_at,
      },
    }, 'Profile retrieved successfully');
  },
};

module.exports = authController;

