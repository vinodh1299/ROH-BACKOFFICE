const Blog = require('../models/Blog');
const { uploadMultiple } = require('../utils/upload');
const fs = require('fs');
const path = require('path');

exports.getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.getAll();
        res.render('blogs/index', { 
            title: 'Blogs', 
            blogs,
            success: req.flash('success'),
            error: req.flash('error')
        });
    } catch (err) {
        console.error('Error in getAllBlogs:', err);
        req.flash('error', 'Failed to fetch blogs');
        res.redirect('/dashboard');
    }
};

exports.getAddBlog = (req, res) => {
    res.render('blogs/add', { title: 'Add Blog' });
};

exports.postAddBlog = async (req, res) => {
    try {
        uploadMultiple(req, res, async (err) => {
            if (err) {
                console.error('Upload error:', err);
                req.flash('error', err.message || 'Error uploading files');
                return res.redirect('/blogs/add');
            }

            try {
                const { title, description, date } = req.body;
                
                // Check if main_image exists
                let main_image = '';
                if (req.files && req.files['main_image'] && req.files['main_image'].length > 0) {
                    main_image = req.files['main_image'][0].filename;
                } else {
                    req.flash('error', 'Main image is required');
                    return res.redirect('/blogs/add');
                }
                
                // Handle additional images
                let images = [];
                if (req.files && req.files['images'] && req.files['images'].length > 0) {
                    images = req.files['images'].map(file => file.filename);
                }

                await Blog.create({
                    title,
                    description,
                    date,
                    main_image,
                    images,
                    username: req.session.user.username
                });

                req.flash('success', 'Blog added successfully');
                res.redirect('/blogs');
            } catch (dbError) {
                console.error('Database error:', dbError);
                req.flash('error', 'Failed to save blog: ' + dbError.message);
                
                // Clean up uploaded files if database operation fails
                if (req.files) {
                    Object.values(req.files).flat().forEach(file => {
                        const filePath = path.join('public/uploads', file.filename);
                        if (fs.existsSync(filePath)) {
                            fs.unlinkSync(filePath);
                        }
                    });
                }
                
                res.redirect('/blogs/add');
            }
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        req.flash('error', 'An unexpected error occurred');
        res.redirect('/blogs/add');
    }
};

exports.getEditBlog = async (req, res) => {
    try {
        const blog = await Blog.getById(req.params.id);
        if (!blog) {
            req.flash('error', 'Blog not found');
            return res.redirect('/blogs');
        }
        
        // Ensure images is an array
        if (!Array.isArray(blog.images)) {
            blog.images = [];
        }
        
        res.render('blogs/edit', { title: 'Edit Blog', blog });
    } catch (err) {
        console.error('Error in getEditBlog:', err);
        req.flash('error', 'Failed to fetch blog');
        res.redirect('/blogs');
    }
};

exports.postEditBlog = async (req, res) => {
    try {
        uploadMultiple(req, res, async (err) => {
            if (err) {
                console.error('Upload error:', err);
                req.flash('error', err.message || 'Error uploading files');
                return res.redirect(`/blogs/edit/${req.params.id}`);
            }

            try {
                const { title, description, date } = req.body;
                const blog = await Blog.getById(req.params.id);
                
                if (!blog) {
                    req.flash('error', 'Blog not found');
                    return res.redirect('/blogs');
                }
                
                // Keep existing main image if no new one uploaded
                let main_image = blog.main_image;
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
                    if (Array.isArray(blog.images)) {
                        images = [...blog.images];
                    }
                }

                console.log('Images array before update:', images); // Debug log

                await Blog.update(req.params.id, {
                    title,
                    description,
                    date,
                    main_image,
                    images
                });

                req.flash('success', 'Blog updated successfully');
                res.redirect('/blogs');
            } catch (dbError) {
                console.error('Database error:', dbError);
                req.flash('error', 'Failed to update blog: ' + dbError.message);
                
                // Clean up uploaded files if database operation fails
                if (req.files) {
                    Object.values(req.files).flat().forEach(file => {
                        const filePath = path.join('public/uploads', file.filename);
                        if (fs.existsSync(filePath)) {
                            fs.unlinkSync(filePath);
                        }
                    });
                }
                
                res.redirect(`/blogs/edit/${req.params.id}`);
            }
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        req.flash('error', 'An unexpected error occurred');
        res.redirect(`/blogs/edit/${req.params.id}`);
    }
};

exports.deleteBlog = async (req, res) => {
    try {
        await Blog.delete(req.params.id);
        req.flash('success', 'Blog deleted successfully');
        res.redirect('/blogs');
    } catch (err) {
        console.error('Error in deleteBlog:', err);
        req.flash('error', 'Failed to delete blog');
        res.redirect('/blogs');
    }
};

// API Endpoints
exports.apiGetAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.getAll();
        res.json({ success: true, data: blogs });
    } catch (err) {
        console.error('Error in apiGetAllBlogs:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch blogs' });
    }
};

exports.apiGetBlog = async (req, res) => {
    try {
        const blog = await Blog.getById(req.params.id);
        if (!blog) {
            return res.status(404).json({ success: false, message: 'Blog not found' });
        }
        res.json({ success: true, data: blog });
    } catch (err) {
        console.error('Error in apiGetBlog:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch blog' });
    }
};