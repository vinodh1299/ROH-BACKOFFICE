const express = require('express');
const session = require('express-session');
const path = require('path');
const flash = require('connect-flash');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();

// Database connection
require('./config/db');

// CORS configuration
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps, curl requests)
        if (!origin) return callback(null, true);

        // List of allowed exact origins
        const allowedOrigins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://localhost:5173',
            'http://localhost:5174',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:5173',
            'https://rohautism.org',
            'https://www.rohautism.org',
            'https://backoffice.rohautism.org'
        ];

        let isAllowed = allowedOrigins.indexOf(origin) !== -1;
        if (!isAllowed) {
            try {
                const hostname = new URL(origin).hostname;
                if (hostname.endsWith('rohautism.org') || hostname === 'localhost' || hostname === '127.0.0.1') {
                    isAllowed = true;
                }
            } catch (e) {}
        }

        if (isAllowed) {
            callback(null, true);
        } else {
            console.warn('Blocked by CORS:', origin);
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true, // Allow cookies to be sent
    optionsSuccessStatus: 200 // Some legacy browsers choke on 204
};

// Middleware
app.use(cors(corsOptions));
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: process.env.SESSION_SECRET || 'auA4FQ2qDAP9HaI9e3Uf',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true if using HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

app.use(flash());

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.set('view options', { layout: false });// Disable default layout

// Global variables
app.use((req, res, next) => {
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    res.locals.user = req.session.user || null;
    next();
});

// Routes
const authRoutes = require('./routes/authRoutes');
const blogRoutes = require('./routes/blogRoutes');
const eventRoutes = require('./routes/eventRoutes');
const achievementRoutes = require('./routes/achievementRoutes');
const contactRoutes = require('./routes/contactRoutes');

app.use('/', authRoutes);
app.use('/blogs', blogRoutes);
app.use('/events', eventRoutes);
app.use('/achievements', achievementRoutes);
app.use('/contacts', contactRoutes);

// Dashboard route
app.get('/dashboard', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    res.render('dashboard', { title: 'Dashboard' });
});

// Home route
app.get('/', (req, res) => {
    res.redirect('/login');
});

// Error handling middleware
app.use((req, res, next) => {
    res.status(404).render('404', { title: 'Page Not Found' });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Global error handler:', err);

    // Don't send error details in production
    const isDev = process.env.NODE_ENV === 'development';
    const message = isDev ? err.message : (err.message || 'Something went wrong');
    const stack = isDev ? err.stack : '';

    // Check if it's an API request
    const isApi = (req.originalUrl && req.originalUrl.includes('/api')) ||
                  (req.path && req.path.includes('/api')) ||
                  req.xhr ||
                  (req.headers.accept && req.headers.accept.includes('json')) ||
                  (req.headers['content-type'] && req.headers['content-type'].includes('json'));

    if (isApi) {
        return res.status(err.status || 500).json({
            success: false,
            message: message,
            error: isDev ? err : {}
        });
    }

    // Otherwise render error page
    res.status(err.status || 500).render('500', {
        title: 'Server Error',
        message: message,
        stack: stack,
        user: res.locals.user || null
    });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit the process, just log the error
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    // Don't exit the process, just log the error
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});