
const authorize = (...allowedRoles) => {
    return (req, res, next) => {

        // Check if user is authenticated
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Please log in first.'
            });
        }

        // Get user's role
        const userRole = req.user.app_metadata?.role;

        // Check if user's role is allowed
        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to access this resource.'
            });
        }

        next();
    };
};

module.exports = authorize;
