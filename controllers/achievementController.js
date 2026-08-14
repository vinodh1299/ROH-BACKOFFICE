const Achievement = require('../models/Achievement');
const { uploadMultiple } = require('../utils/upload');
const fs = require('fs');
const path = require('path');

exports.getAllAchievements = async (req, res) => {
    try {
        const achievements = await Achievement.getAll();
        res.render('achievements/index', { 
            title: 'Achievements', 
            achievements,
            success: req.flash('success'),
            error: req.flash('error')
        });
    } catch (err) {
        console.error('Error in getAllAchievements:', err);
        req.flash('error', 'Failed to fetch achievements');
        res.redirect('/dashboard');
    }
};

exports.getAddAchievement = (req, res) => {
    res.render('achievements/add', { title: 'Add Achievement' });
};

exports.postAddAchievement = async (req, res) => {
    try {
        // Use the upload middleware directly
        uploadMultiple(req, res, async (err) => {
            if (err) {
                console.error('Upload error:', err);
                req.flash('error', err.message || 'Error uploading files');
                return res.redirect('/achievements/add');
            }

            try {
                const { title, description } = req.body;
                
                // Check if main_image exists
                let main_image = '';
                if (req.files && req.files['main_image'] && req.files['main_image'].length > 0) {
                    main_image = req.files['main_image'][0].filename;
                } else {
                    req.flash('error', 'Main image is required');
                    return res.redirect('/achievements/add');
                }
                
                // Handle additional images
                let images = [];
                if (req.files && req.files['images'] && req.files['images'].length > 0) {
                    images = req.files['images'].map(file => file.filename);
                }

                await Achievement.create({
                    title,
                    description,
                    main_image,
                    images: JSON.stringify(images)
                });

                req.flash('success', 'Achievement added successfully');
                res.redirect('/achievements');
            } catch (dbError) {
                console.error('Database error:', dbError);
                req.flash('error', 'Failed to save achievement: ' + dbError.message);
                
                // Clean up uploaded files if database operation fails
                if (req.files) {
                    Object.values(req.files).flat().forEach(file => {
                        const filePath = path.join('public/uploads', file.filename);
                        if (fs.existsSync(filePath)) {
                            fs.unlinkSync(filePath);
                        }
                    });
                }
                
                res.redirect('/achievements/add');
            }
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        req.flash('error', 'An unexpected error occurred');
        res.redirect('/achievements/add');
    }
};

exports.getEditAchievement = async (req, res) => {
    try {
        const achievement = await Achievement.getById(req.params.id);
        if (!achievement) {
            req.flash('error', 'Achievement not found');
            return res.redirect('/achievements');
        }
        res.render('achievements/edit', { title: 'Edit Achievement', achievement });
    } catch (err) {
        console.error('Error in getEditAchievement:', err);
        req.flash('error', 'Failed to fetch achievement');
        res.redirect('/achievements');
    }
};

exports.postEditAchievement = async (req, res) => {
    try {
        uploadMultiple(req, res, async (err) => {
            if (err) {
                console.error('Upload error:', err);
                req.flash('error', err.message || 'Error uploading files');
                return res.redirect(`/achievements/edit/${req.params.id}`);
            }

            try {
                const { title, description } = req.body;
                const achievement = await Achievement.getById(req.params.id);
                
                if (!achievement) {
                    req.flash('error', 'Achievement not found');
                    return res.redirect('/achievements');
                }
                
                // Keep existing main image if no new one uploaded
                let main_image = achievement.main_image;
                if (req.files && req.files['main_image'] && req.files['main_image'].length > 0) {
                    main_image = req.files['main_image'][0].filename;
                }

                // Handle additional images - preserve existing if no new ones uploaded
                let images = achievement.images ? JSON.parse(achievement.images) : [];
                if (req.files && req.files['images'] && req.files['images'].length > 0) {
                    // Replace existing images with new ones
                    images = req.files['images'].map(file => file.filename);
                }

                await Achievement.update(req.params.id, {
                    title,
                    description,
                    main_image,
                    images: JSON.stringify(images)
                });

                req.flash('success', 'Achievement updated successfully');
                res.redirect('/achievements');
            } catch (dbError) {
                console.error('Database error:', dbError);
                req.flash('error', 'Failed to update achievement: ' + dbError.message);
                
                // Clean up uploaded files if database operation fails
                if (req.files) {
                    Object.values(req.files).flat().forEach(file => {
                        const filePath = path.join('public/uploads', file.filename);
                        if (fs.existsSync(filePath)) {
                            fs.unlinkSync(filePath);
                        }
                    });
                }
                
                res.redirect(`/achievements/edit/${req.params.id}`);
            }
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        req.flash('error', 'An unexpected error occurred');
        res.redirect(`/achievements/edit/${req.params.id}`);
    }
};

exports.deleteAchievement = async (req, res) => {
    try {
        await Achievement.delete(req.params.id);
        req.flash('success', 'Achievement deleted successfully');
        res.redirect('/achievements');
    } catch (err) {
        console.error('Error in deleteAchievement:', err);
        req.flash('error', 'Failed to delete achievement');
        res.redirect('/achievements');
    }
};

// API Endpoints
exports.apiGetAllAchievements = async (req, res) => {
    try {
        const achievements = await Achievement.getAll();
        res.json({ success: true, data: achievements });
    } catch (err) {
        console.error('Error in apiGetAllAchievements:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch achievements' });
    }
};

exports.apiGetAchievement = async (req, res) => {
    try {
        const achievement = await Achievement.getById(req.params.id);
        if (!achievement) {
            return res.status(404).json({ success: false, message: 'Achievement not found' });
        }
        res.json({ success: true, data: achievement });
    } catch (err) {
        console.error('Error in apiGetAchievement:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch achievement' });
    }
};