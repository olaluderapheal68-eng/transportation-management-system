
const express = require('express');
const router = express.Router();

const journeyController = require('./journey.controller');
const { validateJourneySearch } = require('./journey.validation');

const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

// Passenger journey search
router.get(
    '/search',
    authenticate,
    authorize('passenger'),
    validateJourneySearch,
    journeyController.searchJourneys
);

module.exports = router;
