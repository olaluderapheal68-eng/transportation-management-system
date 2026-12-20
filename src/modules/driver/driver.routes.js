
const express = require("express");
const router = express.Router();

const {
  getDriverProfile,
  saveDriverProfile,
  updateDriverProfile,
  submitDriverDocuments,
  getDriverDocuments,
  setDriverAvailability,
  updateDriverLocation,
  getDriverLocation,
} = require("./driver.controller");

const authenticate = require("../../middleware/authenticate");
const authorize = require("../../middleware/authorize");
const {
  validateDriverProfile,
  validateAvailability,
  validateLocation,
} = require("./driver.validation");

const uploadDriverImages = require("./upload.middleware");
const uploadDriverDocuments = require("./document-upload.middleware");

// GET /api/driver/me
router.get(
  "/me",
  authenticate,
  authorize("driver"),
  getDriverProfile
);

// POST /api/driver/profile
router.post(
  "/profile",
  authenticate,
  authorize("driver"),
  uploadDriverImages,
  validateDriverProfile,
  saveDriverProfile
);

// PUT /api/driver/profile
router.put(
  "/profile",
  authenticate,
  authorize("driver"),
  uploadDriverImages,
  validateDriverProfile,
  updateDriverProfile
);


// POST /api/driver/documents
router.post(
  "/documents",
  authenticate,
  authorize("driver"),
  uploadDriverDocuments,
  submitDriverDocuments
);

// GET /api/driver/documents
router.get(
  "/documents",
  authenticate,
  authorize("driver"),
  getDriverDocuments
);

// PATCH /api/driver/availability
router.patch(
  "/availability",
  authenticate,
  authorize("driver"),
  validateAvailability,
  setDriverAvailability
);

// PATCH /api/driver/location
router.patch(
  "/location",
  authenticate,
  authorize("driver"),
  validateLocation,
  updateDriverLocation
);

// GET /api/driver/location
router.get(
  "/location",
  authenticate,
  authorize("driver"),
  getDriverLocation
);

module.exports = router;
