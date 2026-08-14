const Event = require('../models/Event');
const { uploadMultiple } = require('../utils/upload');
const fs = require('fs');
const path = require('path');

exports.getAllEvents = async (req, res) => {
    try {
        const events = await Event.getAll();
        res.render('events/index', { 
            title: 'Events',
            events,
            success: req.flash('success'),
            error: req.flash('error'),
            user: req.session.user
        });
    } catch (err) {
        console.error('Error in getAllEvents:', err);
        req.flash('error', 'Failed to fetch events');
        res.redirect('/dashboard');
    }
};

exports.getAddEvent = (req, res) => {
    res.render('events/add', { title: 'Add Event' });
};

exports.postAddEvent = async (req, res) => {
    try {
        uploadMultiple(req, res, async (err) => {
            if (err) {
                console.error('Upload error:', err);
                req.flash('error', err.message || 'Error uploading files');
                return res.redirect('/events/add');
            }

            try {
                const { date, title, description, registration_link } = req.body;
                
                // Check if main_image exists
                let main_image = '';
                if (req.files && req.files['main_image'] && req.files['main_image'].length > 0) {
                    main_image = req.files['main_image'][0].filename;
                } else {
                    req.flash('error', 'Main image is required');
                    return res.redirect('/events/add');
                }
                
                // Handle additional images
                let images = [];
                if (req.files && req.files['images'] && req.files['images'].length > 0) {
                    images = req.files['images'].map(file => file.filename);
                }

                await Event.create({
                    date,
                    title,
                    description,
                    main_image,
                    images,
                    registration_link
                });

                req.flash('success', 'Event added successfully');
                res.redirect('/events');
            } catch (dbError) {
                console.error('Database error:', dbError);
                req.flash('error', 'Failed to save event: ' + dbError.message);
                
                // Clean up uploaded files if database operation fails
                if (req.files) {
                    Object.values(req.files).flat().forEach(file => {
                        const filePath = path.join('public/uploads', file.filename);
                        if (fs.existsSync(filePath)) {
                            fs.unlinkSync(filePath);
                        }
                    });
                }
                
                res.redirect('/events/add');
            }
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        req.flash('error', 'An unexpected error occurred');
        res.redirect('/events/add');
    }
};

exports.getEditEvent = async (req, res) => {
    try {
        const event = await Event.getById(req.params.id);
        if (!event) {
            req.flash('error', 'Event not found');
            return res.redirect('/events');
        }
        
        // Ensure images is an array
        if (!Array.isArray(event.images)) {
            event.images = [];
        }
        
        res.render('events/edit', { title: 'Edit Event', event });
    } catch (err) {
        console.error('Error in getEditEvent:', err);
        req.flash('error', 'Failed to fetch event');
        res.redirect('/events');
    }
};

exports.postEditEvent = async (req, res) => {
    try {
        uploadMultiple(req, res, async (err) => {
            if (err) {
                console.error('Upload error:', err);
                req.flash('error', err.message || 'Error uploading files');
                return res.redirect(`/events/edit/${req.params.id}`);
            }

            try {
                const { date, title, description, registration_link } = req.body;
                const event = await Event.getById(req.params.id);
                
                if (!event) {
                    req.flash('error', 'Event not found');
                    return res.redirect('/events');
                }
                
                // Keep existing main image if no new one uploaded
                let main_image = event.main_image;
                if (req.files && req.files['main_image'] && req.files['main_image'].length > 0) {
                    main_image = req.files['main_image'][0].filename;
                }

                // Handle additional images - always start with a clean array
                let images = [];
                
                // If new images are uploaded, use them
                if (req.files && req.files['images'] && req.files['images'].length > 0) {
                    images = req.files['images'].map(file => file.filename);
                } else {
                    // If no new images, keep the existing ones
                    if (Array.isArray(event.images)) {
                        images = [...event.images];
                    }
                }

                console.log('Images array before update:', images); // Debug log

                await Event.update(req.params.id, {
                    date,
                    title,
                    description,
                    main_image,
                    images,
                    registration_link
                });

                req.flash('success', 'Event updated successfully');
                res.redirect('/events');
            } catch (dbError) {
                console.error('Database error:', dbError);
                req.flash('error', 'Failed to update event: ' + dbError.message);
                
                // Clean up uploaded files if database operation fails
                if (req.files) {
                    Object.values(req.files).flat().forEach(file => {
                        const filePath = path.join('public/uploads', file.filename);
                        if (fs.existsSync(filePath)) {
                            fs.unlinkSync(filePath);
                        }
                    });
                }
                
                res.redirect(`/events/edit/${req.params.id}`);
            }
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        req.flash('error', 'An unexpected error occurred');
        res.redirect(`/events/edit/${req.params.id}`);
    }
};

exports.deleteEvent = async (req, res) => {
    try {
        await Event.delete(req.params.id);
        req.flash('success', 'Event deleted successfully');
        res.redirect('/events');
    } catch (err) {
        console.error('Error in deleteEvent:', err);
        req.flash('error', 'Failed to delete event');
        res.redirect('/events');
    }
};

// API Endpoints
exports.apiGetAllEvents = async (req, res) => {
    try {
        const events = await Event.getAll();
        res.json({ success: true, data: events });
    } catch (err) {
        console.error('Error in apiGetAllEvents:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch events' });
    }
};

exports.apiGetEvent = async (req, res) => {
    try {
        const event = await Event.getById(req.params.id);
        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }
        res.json({ success: true, data: event });
    } catch (err) {
        console.error('Error in apiGetEvent:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch event' });
    }
};