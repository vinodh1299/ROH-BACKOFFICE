const pool = require('../config/db');

class Blog {
    static async getAll() {
        try {
            const [rows] = await pool.query('SELECT * FROM blogs ORDER BY created_at DESC');
            
            // Parse images for each blog
            return rows.map(blog => {
                blog.images = this.parseImages(blog.images);
                return blog;
            });
        } catch (error) {
            console.error('Error in Blog.getAll:', error);
            throw error;
        }
    }

    static async getById(id) {
        try {
            const [rows] = await pool.query('SELECT * FROM blogs WHERE id = ?', [id]);
            if (rows.length > 0) {
                const blog = rows[0];
                blog.images = this.parseImages(blog.images);
                return blog;
            }
            return null;
        } catch (error) {
            console.error('Error in Blog.getById:', error);
            throw error;
        }
    }

    // Helper function to parse images from database
    static parseImages(imagesData) {
        if (!imagesData) return [];
        
        try {
            // If it's already an array, return it
            if (Array.isArray(imagesData)) {
                return imagesData;
            }
            
            // If it's a string, try to parse it
            if (typeof imagesData === 'string') {
                // Remove any outer quotes if present
                let cleanStr = imagesData;
                if (cleanStr.startsWith('"') && cleanStr.endsWith('"')) {
                    cleanStr = cleanStr.slice(1, -1);
                }
                
                // Replace escaped quotes
                cleanStr = cleanStr.replace(/\\"/g, '"');
                
                // Parse JSON
                return JSON.parse(cleanStr);
            }
            
            return [];
        } catch (e) {
            console.error('Error parsing images:', e);
            return [];
        }
    }

    // Helper function to create clean JSON string for storage
    static createImagesJson(imagesArray) {
        if (!imagesArray || imagesArray.length === 0) {
            return '[]';
        }
        
        // Create a manual JSON string to avoid escaping issues
        let jsonStr = '[';
        for (let i = 0; i < imagesArray.length; i++) {
            if (i > 0) jsonStr += ',';
            jsonStr += '"' + imagesArray[i] + '"';
        }
        jsonStr += ']';
        
        return jsonStr;
    }

    static async create({ title, description, date, main_image, images, username }) {
        try {
            const imagesJson = this.createImagesJson(images || []);
            
            console.log('Creating blog with images:', imagesJson); // Debug log
            
            const [result] = await pool.query(
                'INSERT INTO blogs (title, description, date, main_image, images, username) VALUES (?, ?, ?, ?, ?, ?)',
                [title, description, date, main_image, imagesJson, username]
            );
            return result.insertId;
        } catch (error) {
            console.error('Error in Blog.create:', error);
            throw error;
        }
    }

    static async update(id, { title, description, date, main_image, images }) {
        try {
            // Ensure images is a clean array
            let cleanImages = [];
            
            if (images && Array.isArray(images)) {
                cleanImages = [...images];
            }
            
            // Create JSON string manually
            const imagesJson = this.createImagesJson(cleanImages);
            
            console.log('Updating blog with images:', imagesJson); // Debug log
            
            await pool.query(
                'UPDATE blogs SET title = ?, description = ?, date = ?, main_image = ?, images = ? WHERE id = ?',
                [title, description, date, main_image, imagesJson, id]
            );
        } catch (error) {
            console.error('Error in Blog.update:', error);
            throw error;
        }
    }

    static async delete(id) {
        try {
            await pool.query('DELETE FROM blogs WHERE id = ?', [id]);
        } catch (error) {
            console.error('Error in Blog.delete:', error);
            throw error;
        }
    }
}

module.exports = Blog;