
const express = require("express");
const router = express.Router();

const authenticate = require("../../middleware/authenticate");
const authorize = require("../../middleware/authorize");

const {
  getRoute,
  createJourney,
} = require("./journey.controller");

// Calculate a route
router.post(
  "/route",
  authenticate,
  authorize("driver", "passenger"),
  getRoute
);

// Publish a driver's journey
router.post(
  "/routes",
  authenticate,
  authorize("driver"),
  createJourney
);

module.exports = router;
