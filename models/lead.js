const db = require('../config/db');

const Lead = {
  // Create a new lead (unclaimed - user_id is null)
  async create(leadData) {
    const { client_name, client_email, phone_number, course_interest } = leadData;
    
    const result = await db.pool.query(
      `INSERT INTO leads (client_name, client_email, phone_number, course_interest, user_id) 
       VALUES ($1, $2, $3, $4, NULL) 
       RETURNING id, client_name, client_email, phone_number, course_interest, user_id, created_at`,
      [client_name, client_email, phone_number, course_interest]
    );
    
    return result.rows[0];
  },

  // Find all unclaimed leads (user_id is null)
  async findUnclaimed() {
    const result = await db.pool.query(
      `SELECT id, client_name, client_email, phone_number, course_interest, user_id, created_at 
       FROM leads 
       WHERE user_id IS NULL 
       ORDER BY created_at DESC`
    );
    
    return result.rows;
  },

  // Find all leads for a specific user
  async findByUserId(userId) {
    const result = await db.pool.query(
      `SELECT id, client_name, client_email, phone_number, course_interest, user_id, created_at 
       FROM leads 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [userId]
    );
    
    return result.rows;
  },

  // Find lead by ID
  async findById(id) {
    const result = await db.pool.query(
      `SELECT id, client_name, client_email, phone_number, course_interest, user_id, created_at 
       FROM leads 
       WHERE id = $1`,
      [id]
    );
    
    return result.rows[0];
  },

  // Claim a lead (update user_id)
  async claim(leadId, userId) {
    const result = await db.pool.query(
      `UPDATE leads 
       SET user_id = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING id, client_name, client_email, phone_number, course_interest, user_id, created_at, updated_at`,
      [userId, leadId]
    );
    
    return result.rows[0];
  },
};

module.exports = Lead;




