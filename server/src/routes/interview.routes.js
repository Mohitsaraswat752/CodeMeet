const express = require("express");
const {protect} = require("../middleware/auth.middleware");

const {
    createAndStartInterview,
    getInterviewById,
    getUserInterviews,
    saveAnswer,
    submitAndEvaluateInterview,
    deleteInterview,
} = require("../controllers/interview.controller");

const router = express.Router();

router.post("/", protect, createAndStartInterview);
router.get("/", protect, getUserInterviews);
router.get("/:id", protect, getInterviewById);
router.post("/:id/answer", protect, saveAnswer);
router.post("/:id/submit", protect, submitAndEvaluateInterview);
router.delete("/:id", protect, deleteInterview);

module.exports = router;