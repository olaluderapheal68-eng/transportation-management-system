
const passengerService = require('./passenger.service');

// Get logged-in passenger's profile
async function getProfile(req, res, next) {
    try {
        const profile = await passengerService.getPassengerProfile(req.user.id);

        res.status(200).json({
            success: true,
            message: 'Passenger profile retrieved successfully.',
            data: profile
        });
    } catch (error) {
        next(error);
    }
}

// Update logged-in passenger's profile
async function updateProfile(req, res, next) {
    try {
        const profile = await passengerService.updatePassengerProfile(
            req.user.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: 'Passenger profile updated successfully.',
            data: profile
        });
    } catch (error) {
        next(error);
    }
}

async function changePassword(req, res, next) {
    try {
        const result = await passengerService.changePassengerPassword(
            req.user.id,
            req.body.newPassword
        );

        res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getProfile,
    updateProfile,
    changePassword
};
