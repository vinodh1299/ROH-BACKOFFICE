const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { validationResult } = require('express-validator');

exports.getLogin = (req, res) => {
    res.render('auth/login', { title: 'Login', error: req.flash('error') });
};

exports.postLogin = async (req, res) => {
    const { username, password } = req.body;
    
    try {
        // 1. Find user
        const user = await User.findByUsername(username);
        if (!user) {
            req.flash('error', 'Invalid credentials');
            return res.redirect('/login');
        }

        // 2. Compare passwords (async)
        const isMatch = await bcrypt.compare(password, user.password);
        console.log('Password Match:', isMatch); // Debug log

        if (!isMatch) {
            req.flash('error', 'Invalid credentials');
            return res.redirect('/login');
        }

        // 3. Set session and redirect
        req.session.user = { id: user.id, username: user.username };
        return res.redirect('/dashboard');

    } catch (err) {
        console.error('Login Error:', err);
        req.flash('error', 'Server error');
        return res.redirect('/login');
    }
};

exports.logout = (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error(err);
        }
        res.redirect('/login');
    });
};