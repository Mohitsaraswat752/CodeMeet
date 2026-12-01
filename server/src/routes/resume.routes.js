const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const {
    upload,
    handleUploadError,
} = require("../middleware/upload.middleware");
const {
    uploadResume,
    getUserResumes,
    getResumeById,
    analyzeResume,
    deleteResume,
} = require("../controllers/resume.controller");

const router = express.Router();

router.post(
    "/upload",
    protect,
    upload.single("resume"),
    handleUploadError,
    uploadResume
);
router.get("/", protect, getUserResumes);
router.get("/:id", protect, getResumeById);
router.post("/:id/analyze", protect, analyzeResume);
router.delete("/:id", protect, deleteResume);

module.exports = router;