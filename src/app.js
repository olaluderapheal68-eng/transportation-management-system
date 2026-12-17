
// Imports
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const journeyRoutes = require('./modules/journey/journey.routes');

const authRoutes = require('./modules/auth/auth.routes');
const passengerRoutes = require('./modules/passenger/passenger.routes');
const errorHandler = require('./middleware/errorHandler');

// Create application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/passenger', passengerRoutes);
app.use('/api/journey', journeyRoutes);

// Test route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'EasyTransit API is running.'
    });
});

// Global error handler (must come after routes)
app.use(errorHandler);

module.exports = app;
