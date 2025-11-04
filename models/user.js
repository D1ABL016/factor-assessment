const db = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
  // Create a new user
  async create(userData) {
    const { email, password, name } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await db.pool.query(
      'INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name',
      [email, hashedPassword, name]
    );
    
    return result.rows[0];
  },

  // Find user by email
  async findByEmail(email) {
    const result = await db.pool.query(
      'SELECT id, email, password, name FROM users WHERE email = $1',
      [email]
    );
    
    return result.rows[0];
  },

  // Find user by ID
  async findById(id) {
    const result = await db.pool.query(
      'SELECT id, email, name FROM users WHERE id = $1',
      [id]
    );
    
    return result.rows[0];
  },

  // Verify password
  async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  },
};

module.exports = User;


