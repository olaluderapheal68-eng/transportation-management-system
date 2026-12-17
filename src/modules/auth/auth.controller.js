
const authService = require('./auth.service');

// PASSENGER REGISTRATION
exports.registerPassenger = async (req, res, next) => {
    try {
        const result = await authService.registerPassenger(req.body);

        res.status(201).json({
            success: true,
            message: result.requiresEmailConfirmation
                ? 'Registration successful. Please check your email and verify your account before logging in.'
                : 'Registration successful.',
            user: {
                id: result.user.id,
                email: result.user.email,
                fullName: result.user.user_metadata?.full_name,
                phone: result.user.user_metadata?.phone,
                role: result.user.app_metadata?.role
            }
        });

    } catch (error) {
        next(error);
    }
};


// PASSENGER LOGIN
exports.loginPassenger = async (req, res, next) => {
    try {
        const result = await authService.loginPassenger(req.body);

        res.status(200).json({
            success: true,
            message: 'Passenger login successful.',
            user: {
                id: result.user.id,
                email: result.user.email,
                fullName: result.user.user_metadata?.full_name,
                phone: result.user.user_metadata?.phone,
                role: result.user.app_metadata?.role
            },
            session: {
                access_token: result.session.access_token,
                refresh_token: result.session.refresh_token
            }
        });

    } catch (error) {
        next(error);
    }
};


// PASSENGER FORGOT PASSWORD
exports.forgotPasswordPassenger = async (req, res, next) => {
    try {
        const result = await authService.forgotPasswordPassenger(req.body);

        res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (error) {
        next(error);
    }
};


// PASSENGER RESET PASSWORD
exports.resetPasswordPassenger = async (req, res, next) => {
    try {
        const result = await authService.resetPasswordPassenger(req.body);

        res.status(200).json({
            success: true,
            message: 'Password has been reset successfully. You can now log in.',
            user: {
                id: result.user.id,
                email: result.user.email
            }
        });

    } catch (error) {
        next(error);
    }
};


// PASSENGER LOGOUT
exports.logoutPassenger = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication token is required.'
            });
        }

        const accessToken = authHeader.split(' ')[1];

        await authService.logoutPassenger(accessToken);

        res.status(200).json({
            success: true,
            message: 'Passenger logged out successfully.'
        });

    } catch (error) {
        next(error);
    }
};
