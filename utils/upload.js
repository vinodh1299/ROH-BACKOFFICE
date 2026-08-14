const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Make sure the uploads directory exists
const uploadDir = 'public/uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Set up storage for uploaded files
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Create a unique filename
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter to only allow images
const fileFilter = (req, file, cb) => {
    try {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'), false);
        }
    } catch (error) {
        console.error('Error in fileFilter:', error);
        cb(error);
    }
};

// Set up multer with storage and file filter
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max file size
        files: 10 // Max 10 files
    }
});

// Export a function that handles multiple file uploads
const uploadMultiple = (req, res, next) => {
    try {
        // Handle multiple files for different fields
        upload.fields([
            { name: 'main_image', maxCount: 1 },
            { name: 'images', maxCount: 9 }
        ])(req, res, function(err) {
            if (err) {
                console.error('Multer error:', err);
                if (err instanceof multer.MulterError) {
                    // A Multer error occurred when uploading.
                    if (err.code === 'LIMIT_FILE_SIZE') {
                        err.message = 'File size too large. Max size is 5MB.';
                    } else if (err.code === 'LIMIT_FILE_COUNT') {
                        err.message = 'Too many files uploaded.';
                    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
                        err.message = 'Unexpected file field.';
                    } else if (err.code === 'LIMIT_PART_COUNT') {
                        err.message = 'Too many parts in the form.';
                    } else if (err.code === 'LIMIT_FIELD_KEY') {
                        err.message = 'Field name too long.';
                    } else if (err.code === 'LIMIT_FIELD_VALUE') {
                        err.message = 'Field value too long.';
                    } else if (err.code === 'LIMIT_FIELD_COUNT') {
                        err.message = 'Too many fields in the form.';
                    }
                }
                return next(err);
            }
            // Everything went fine.
            next();
        });
    } catch (error) {
        console.error('Error in uploadMultiple:', error);
        next(error);
    }
};

module.exports = { uploadMultiple };