const pool = require('../config/db');

class Achievement {
    static async getAll() {
        const [rows] = await pool.query('SELECT * FROM achievements ORDER BY created_at DESC');
        return rows;
    }

    static async getById(id) {
        const [rows] = await pool.query('SELECT * FROM achievements WHERE id = ?', [id]);
        return rows[0];
    }

    static async create({ title, description, main_image, images }) {
        // Ensure images is a string (JSON)
        const imagesJson = typeof images === 'string' ? images : JSON.stringify(images);
        const [result] = await pool.query(
            'INSERT INTO achievements (title, description, main_image, images) VALUES (?, ?, ?, ?)',
            [title, description, main_image, imagesJson]
        );
        return result.insertId;
    }

    static async update(id, { title, description, main_image, images }) {
        // Ensure images is a string (JSON)
        const imagesJson = typeof images === 'string' ? images : JSON.stringify(images);
        await pool.query(
            'UPDATE achievements SET title = ?, description = ?, main_image = ?, images = ? WHERE id = ?',
            [title, description, main_image, imagesJson, id]
        );
    }

    static async delete(id) {
        await pool.query('DELETE FROM achievements WHERE id = ?', [id]);
    }
}

module.exports = Achievement;