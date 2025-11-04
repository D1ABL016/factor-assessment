const jwt = require('jsonwebtoken');
const { AuthenticationError } = require('../utils/errors');
const config = require('../config/env');

const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      throw new AuthenticationError('Access token required');
    }

    jwt.verify(
      token,
      config.jwt.secret,
      (err, decoded) => {
        if (err) {
          throw new AuthenticationError('Invalid or expired token');
        }

        req.userId = decoded.userId;
        next();
      }
    );
  } catch (error) {
    next(error);
  }
};

module.exports = authenticateToken;

