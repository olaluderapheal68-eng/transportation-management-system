
const errorHandler = (err, req, res, next) => {

    // Get the appropriate status code
    const statusCode = err.status || err.statusCode || 500;

    // Display error in terminal for debugging
    console.error(err);

    // Send error response
    res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? 'Internal server error.'
            : err.message
    });
};

module.exports = errorHandler;
