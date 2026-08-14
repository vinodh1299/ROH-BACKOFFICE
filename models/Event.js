const pool = require('../config/db');

class Event {
    static async getAll() {
        try {
            const [rows] = await pool.query('SELECT * FROM events ORDER BY created_at DESC');
            
            // Parse images for each event
            return rows.map(event => {
                event.images = this.parseImages(event.images);
                return event;
            });
        } catch (error) {
            console.error('Error in Event.getAll:', error);
            throw error;
        }
    }

    static async getById(id) {
        try {
            const [rows] = await pool.query('SELECT * FROM events WHERE id = ?', [id]);
            if (rows.length > 0) {
                const event = rows[0];
                event.images = this.parseImages(event.images);
                return event;
            }
            return null;
        } catch (error) {
            console.error('Error in Event.getById:', error);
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

    static async create({ date, title, description, main_image, images, registration_link }) {
        try {
            const imagesJson = this.createImagesJson(images || []);
            
            console.log('Creating event with images:', imagesJson); // Debug log
            
            const [result] = await pool.query(
                'INSERT INTO events (date, title, description, main_image, images, registration_link) VALUES (?, ?, ?, ?, ?, ?)',
                [date, title, description, main_image, imagesJson, registration_link]
            );
            return result.insertId;
        } catch (error) {
            console.error('Error in Event.create:', error);
            throw error;
        }
    }

    static async update(id, { date, title, description, main_image, images, registration_link }) {
        try {
            // Ensure images is a clean array
            let cleanImages = [];
            
            if (images && Array.isArray(images)) {
                cleanImages = [...images];
            }
            
            // Create JSON string manually
            const imagesJson = this.createImagesJson(cleanImages);
            
            console.log('Updating event with images:', imagesJson); // Debug log
            
            await pool.query(
                'UPDATE events SET date = ?, title = ?, description = ?, main_image = ?, images = ?, registration_link = ? WHERE id = ?',
                [date, title, description, main_image, imagesJson, registration_link, id]
            );
        } catch (error) {
            console.error('Error in Event.update:', error);
            throw error;
        }
    }

    static async delete(id) {
        try {
            await pool.query('DELETE FROM events WHERE id = ?', [id]);
        } catch (error) {
            console.error('Error in Event.delete:', error);
            throw error;
        }
    }
}

module.exports = Event;