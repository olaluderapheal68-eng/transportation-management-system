
const express = require('express');
const router = express.Router();

const passengerController = require('./passenger.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

// Protect all passenger routes
router.use(authenticate, authorize('passenger'));

// View passenger profile
router.get('/profile', passengerController.getProfile);

// Update passenger profile
router.put('/profile', passengerController.updateProfile);

// Change passenger password
router.patch('/change-password', passengerController.changePassword);

module.exports = router;
