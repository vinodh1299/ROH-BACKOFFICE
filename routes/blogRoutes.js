const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Admin routes
router.get('/', isAuthenticated, blogController.getAllBlogs);
router.get('/add', isAuthenticated, blogController.getAddBlog);
router.post('/add', isAuthenticated, blogController.postAddBlog);
router.get('/edit/:id', isAuthenticated, blogController.getEditBlog);
router.post('/edit/:id', isAuthenticated, blogController.postEditBlog);
router.get('/delete/:id', isAuthenticated, blogController.deleteBlog);

// API routes
router.get('/api/blogs', blogController.apiGetAllBlogs);
router.get('/api/blogs/:id', blogController.apiGetBlog);

module.exports = router;