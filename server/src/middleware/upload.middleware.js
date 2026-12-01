const multer = require("multer");

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
    if (
        file.mimetype !== "application/pdf" ||
        !file.originalname.toLowerCase().endsWith(".pdf")
    ) {
        const error = new Error("Only PDF files are allowed");
        error.statusCode = 400;
        return callback(error);
    }

    return callback(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
    },
});

const handleUploadError = (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        const message =
            error.code === "LIMIT_FILE_SIZE"
                ? "Resume must be 5 MB or smaller."
                : "Invalid resume upload.";

        return res.status(statusCode).json({ success: false, message });
    }

    if (error.statusCode === 400) {
        return res.status(400).json({ success: false, message: error.message });
    }

    return next(error);
};

module.exports = { upload, handleUploadError };
