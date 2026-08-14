const express = require('express');
const router = express.Router();
const achievementController = require('../controllers/achievementController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Admin routes
router.get('/', isAuthenticated, achievementController.getAllAchievements);
router.get('/add', isAuthenticated, achievementController.getAddAchievement);
router.post('/add', isAuthenticated, achievementController.postAddAchievement);
router.get('/edit/:id', isAuthenticated, achievementController.getEditAchievement);
router.post('/edit/:id', isAuthenticated, achievementController.postEditAchievement);
router.get('/delete/:id', isAuthenticated, achievementController.deleteAchievement);

// API routes
router.get('/api/achievements', achievementController.apiGetAllAchievements);
router.get('/api/achievements/:id', achievementController.apiGetAchievement);

module.exports = router;