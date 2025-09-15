const pool = require('../config/database');

class Chat {
  static async create(userId, message, response) {
    const [result] = await pool.query(
      'INSERT INTO chats (user_id, message, response) VALUES (?, ?, ?)',
      [userId, message, response]
    );
    return result.insertId;
  }

  static async findByUserId(userId) {
    const [rows] = await pool.query(
      'SELECT * FROM chats WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  }
}

module.exports = Chat;
