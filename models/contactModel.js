const db = require('../config/db');

class Contact {
  // Helper function to parse reports safely
  static parseReports(reportsData) {
    if (!reportsData) return [];
    if (typeof reportsData === 'object') return reportsData;
    try {
      return JSON.parse(reportsData);
    } catch (e) {
      console.error('Error parsing reports:', e);
      return [];
    }
  }

  // Create a new contact
  static async create(contactData) {
    const { name, age, dob, phone1, phone2, email, address, diagnosis, locationPreference, location_preference, reports } = contactData;
    const locPref = locationPreference || location_preference || null;
    
    let reportsJson = null;
    if (reports) {
      reportsJson = typeof reports === 'string' ? reports : JSON.stringify(reports);
    }
    
    const sql = `INSERT INTO contacts (name, age, dob, phone1, phone2, email, address, diagnosis, location_preference, reports) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    try {
      const [result] = await db.execute(sql, [
        name,
        age,
        dob,
        phone1,
        phone2 || null,
        email || null,
        address,
        diagnosis || null,
        locPref,
        reportsJson
      ]);
      return {
        id: result.insertId,
        ...contactData,
        email: email || null,
        location_preference: locPref,
        reports: this.parseReports(reportsJson)
      };
    } catch (error) {
      throw new Error(`Error creating contact: ${error.message}`);
    }
  }

  // Get all contacts
  static async getAll() {
    const sql = 'SELECT * FROM contacts ORDER BY created_at DESC';
    
    try {
      const [rows] = await db.execute(sql);
      return rows.map(row => ({
        ...row,
        reports: this.parseReports(row.reports)
      }));
    } catch (error) {
      throw new Error(`Error retrieving contacts: ${error.message}`);
    }
  }

  // Get contact by ID
  static async getById(id) {
    const sql = 'SELECT * FROM contacts WHERE id = ?';
    
    try {
      const [rows] = await db.execute(sql, [id]);
      if (rows.length > 0) {
        const contact = rows[0];
        contact.reports = this.parseReports(contact.reports);
        return contact;
      }
      return null;
    } catch (error) {
      throw new Error(`Error retrieving contact: ${error.message}`);
    }
  }

  // Delete contact by ID
  static async delete(id) {
    const sql = 'DELETE FROM contacts WHERE id = ?';
    
    try {
      const [result] = await db.execute(sql, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error deleting contact: ${error.message}`);
    }
  }
}

module.exports = Contact;