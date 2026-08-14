const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Admin routes - Contact listing and delete
router.get('/', isAuthenticated, contactController.getAllContactsPage);
router.get('/delete/:id', isAuthenticated, contactController.deleteContactPage);

// API routes
router.post('/api', contactController.createContact);
router.get('/api', contactController.getAllContacts);
router.get('/api/:id', contactController.getContactById);
router.delete('/api/:id', contactController.deleteContact);

module.exports = router;