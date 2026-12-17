
const validateJourneySearch = (req, res, next) => {
    const {
        pickupLat,
        pickupLng,
        destinationLat,
        destinationLng,
        departureDate,
        seats
    } = req.query;

    // Check that all required information was provided
    if (
        pickupLat === undefined ||
        pickupLng === undefined ||
        destinationLat === undefined ||
        destinationLng === undefined ||
        !departureDate ||
        seats === undefined
    ) {
        return res.status(400).json({
            success: false,
            message: 'Please provide all journey search details.'
        });
    }

    // Convert coordinates and seats into numbers
    const pickupLatitude = Number(pickupLat);
    const pickupLongitude = Number(pickupLng);
    const destinationLatitude = Number(destinationLat);
    const destinationLongitude = Number(destinationLng);
    const seatCount = Number(seats);

    // Validate numbers
    if (
        !Number.isFinite(pickupLatitude) ||
        !Number.isFinite(pickupLongitude) ||
        !Number.isFinite(destinationLatitude) ||
        !Number.isFinite(destinationLongitude) ||
        !Number.isInteger(seatCount)
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid coordinates or seat count.'
        });
    }

    // Validate coordinate ranges
    if (
        pickupLatitude < -90 || pickupLatitude > 90 ||
        destinationLatitude < -90 || destinationLatitude > 90 ||
        pickupLongitude < -180 || pickupLongitude > 180 ||
        destinationLongitude < -180 || destinationLongitude > 180
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid location coordinates.'
        });
    }

    // Validate seat count
    if (seatCount < 1) {
        return res.status(400).json({
            success: false,
            message: 'At least one seat must be requested.'
        });
    }

    // Validate departure date
    if (Number.isNaN(Date.parse(departureDate))) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid departure date.'
        });
    }

    // Save validated information for the next stage
    req.journeySearch = {
        pickupLat: pickupLatitude,
        pickupLng: pickupLongitude,
        destinationLat: destinationLatitude,
        destinationLng: destinationLongitude,
        departureDate,
        seats: seatCount
    };

    next();
};

module.exports = {
    validateJourneySearch
};
  