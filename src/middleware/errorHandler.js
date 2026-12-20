
const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.status || err.statusCode || 500;
  let message = err.message;

  // Multer upload errors
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      statusCode = 413;
      message = "Uploaded file exceeds the allowed size.";
    } else if (
      err.code === "LIMIT_FILE_COUNT" ||
      err.code === "LIMIT_UNEXPECTED_FILE"
    ) {
      statusCode = 400;
      message = "Invalid number or field name of uploaded files.";
    } else {
      statusCode = 400;
      message = "File upload could not be processed.";
    }
  }

  // Unsupported file formats
  if (
    err.message?.includes("Only JPG") ||
    err.message?.includes("Only PDF")
  ) {
    statusCode = 400;
  }

  if (statusCode >= 500) {
    message = "An internal server error occurred.";
  }

  return res.status(statusCode).json({
    success: false,
    message: message || "An unexpected error occurred.",
  });
};

module.exports = errorHandler;
