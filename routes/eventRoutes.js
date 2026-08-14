const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Admin routes
router.get('/', isAuthenticated, eventController.getAllEvents);
router.get('/add', isAuthenticated, eventController.getAddEvent);
router.post('/add', isAuthenticated, eventController.postAddEvent);
router.get('/edit/:id', isAuthenticated, eventController.getEditEvent);
router.post('/edit/:id', isAuthenticated, eventController.postEditEvent);
router.get('/delete/:id', isAuthenticated, eventController.deleteEvent);

// API routes
router.get('/api/events', eventController.apiGetAllEvents);
router.get('/api/events/:id', eventController.apiGetEvent);

module.exports = router;