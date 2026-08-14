const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { check } = require('express-validator');
const User = require('../models/User');
const bcrypt = require('bcryptjs'); // Add this line
const pool = require('../config/db');


router.get('/login', authController.getLogin);
router.post('/login', [
    check('username').notEmpty().withMessage('Username is required'),
    check('password').notEmpty().withMessage('Password is required')
], authController.postLogin);
router.get('/logout', authController.logout);


// Temporary route to reset admin password
router.get('/reset-admin', async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        await pool.query(
            'UPDATE users SET password = ? WHERE username = "admin"',
            [hashedPassword]
        );
        
        res.send(`
            <h1>Admin password reset successful</h1>
            <p>New hash: ${hashedPassword}</p>
            <p>You can now login with username: admin, password: admin123</p>
            <a href="/login">Go to Login</a>
        `);
    } catch (err) {
        console.error('Reset admin error:', err);
        res.status(500).send(`
            <h1>Error resetting admin</h1>
            <pre>${err.message}</pre>
            <a href="/login">Back to Login</a>
        `);
    }
});

module.exports = router;

module.exports = router;