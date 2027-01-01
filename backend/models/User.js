import { pool } from "../db.js";

export class User {
  static async findById(id) {
    const result = await pool.query(
      "SELECT id, username, email, created_at FROM users WHERE id = $1",
      [id],
    );

    return result.rows[0] || null;
  }

  static async findByEmail(email) {
    const result = await pool.query(
      "SELECT id, username, email, password_hash, created_at FROM users WHERE LOWER(email) = $1",
      [email.trim().toLowerCase()],
    );

    return result.rows[0] || null;
  }

  static async create({ username, email, passwordHash }) {
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
      [username.trim(), email.trim().toLowerCase(), passwordHash],
    );

    return result.rows[0];
  }
}
