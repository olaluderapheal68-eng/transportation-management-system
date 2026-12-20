
const validateDriverProfile = (req, res, next) => {
  const { fullName, phoneNumber, plateNumber, passengerSeats } =
    req.body;

  if (
    typeof fullName !== "string" ||
    typeof phoneNumber !== "string" ||
    typeof plateNumber !== "string" ||
    passengerSeats === undefined ||
    passengerSeats === null ||
    String(passengerSeats).trim() === ""
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Full name, phone number, plate number and passenger seats are required.",
    });
  }

  if (fullName.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid full name.",
    });
  }

  if (phoneNumber.trim().length < 7) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid phone number.",
    });
  }

  if (plateNumber.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid vehicle plate number.",
    });
  }

  const seats = Number(passengerSeats);

  if (!Number.isInteger(seats) || seats < 1) {
    return res.status(400).json({
      success: false,
      message: "Passenger seats must be a positive whole number.",
    });
  }

  next();
};

const validateAvailability = (req, res, next) => {
  if (!["online", "offline"].includes(req.body.status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be online or offline.",
    });
  }

  next();
};

const validateLocation = (req, res, next) => {
  const { latitude, longitude } = req.body;

  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid numeric latitude and longitude are required.",
    });
  }

  next();
};

module.exports = {
  validateDriverProfile,
  validateAvailability,
  validateLocation,
};
