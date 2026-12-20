const locationService = require("./location.service");

const {
  createDriverProfile,
  updateDriverProfile,
  getDriverProfileDetails,
  submitDriverDocuments,
  getDriverDocuments,
} = require("./driver.service");

// GET /api/driver/me
exports.getDriverProfile = async (req, res, next) => {
  try {
    const driver = await getDriverProfileDetails(req.user.id);

    driver.email = req.user.email;
    driver.role = req.user.app_metadata?.role;

    return res.status(200).json({
      success: true,
      message: "Driver profile retrieved successfully.",
      driver,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/driver/profile
exports.saveDriverProfile = async (req, res, next) => {
  try {
    const result = await createDriverProfile(
      req.user.id,
      req.body,
      req.files
    );

    return res.status(201).json({
      success: true,
      message: result.message,
      vehicle: result.vehicle,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/driver/profile
exports.updateDriverProfile = async (req, res, next) => {
  try {
    const result = await updateDriverProfile(
      req.user.id,
      req.body,
      req.files
    );

    return res.status(200).json({
      success: true,
      message: result.message,
      vehicle: result.vehicle,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/driver/documents
exports.submitDriverDocuments = async (req, res, next) => {
  try {
    const result = await submitDriverDocuments(
      req.user.id,
      req.files
    );

    return res.status(201).json({
      success: true,
      message: result.message,
      documents: result.documents,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/driver/documents
exports.getDriverDocuments = async (req, res, next) => {
  try {
    const result = await getDriverDocuments(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Driver documents retrieved successfully.",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/driver/availability
exports.setDriverAvailability = async (req, res, next) => {
  try {
    const result = await locationService.setDriverAvailability({
      driverId: req.user.id,
      status: req.body.status,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/driver/location
exports.updateDriverLocation = async (req, res, next) => {
  try {
    const result = await locationService.updateDriverLocation({
      driverId: req.user.id,
      latitude: req.body.latitude,
      longitude: req.body.longitude,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/driver/location
exports.getDriverLocation = async (req, res, next) => {
  try {
    const result = await locationService.getDriverLocation({
      driverId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};