
const express = require('express');
const router = express.Router();

const authController = require('./auth.controller');

// PASSENGER REGISTRATION
router.post('/passenger/register', authController.registerPassenger);

// PASSENGER LOGIN
router.post('/passenger/login', authController.loginPassenger);

// PASSENGER FORGOT PASSWORD
router.post('/passenger/forgot-password', authController.forgotPasswordPassenger);

// PASSENGER RESET PASSWORD
router.post('/passenger/reset-password', authController.resetPasswordPassenger);

// PASSENGER LOGOUT
router.post('/passenger/logout', authController.logoutPassenger);

module.exports = router;
