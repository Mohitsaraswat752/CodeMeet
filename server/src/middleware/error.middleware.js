const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const statusCode =
        Number.isInteger(error.statusCode) && error.statusCode >= 400 && error.statusCode < 600
            ? error.statusCode
            : Number.isInteger(error.status) && error.status >= 400 && error.status < 600
              ? error.status
              : 500;

    console.error("Unhandled request error:", {
        method: req.method,
        path: req.path,
        statusCode,
        message: error.message,
    });

    const message =
        statusCode === 400
            ? "Invalid request."
            : statusCode === 413
              ? "Request payload is too large."
              : "Internal server error.";
    return res.status(statusCode).json({ success: false, message });
};

module.exports = { errorHandler };