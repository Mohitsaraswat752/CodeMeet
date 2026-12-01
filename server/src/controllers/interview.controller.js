const mongoose = require("mongoose");
const Interview = require("../models/Interview");
const Resume = require("../models/Resume");
const {
    generateInterviewQuestions,
    evaluateCandidateAnswer,
    generateFinalPerformanceReport,
} = require("../service/aiService");

const interviewTypes = ["Technical", "HR", "Mixed"];
const experienceLevels = ["Fresher", "Beginner", "Experienced"];
const difficulties = ["Easy", "Medium", "Hard"];
const answerModes = ["Text", "Voice", "Mixed"];

const ownedInterviewQuery = (id, userId) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    return Interview.findOne({ _id: id, userId });
};

const sendServiceError = (res, error, fallbackMessage) => {
    const statusCode = error.statusCode || 500;
    if (statusCode >= 500) {
        console.error(`${fallbackMessage}:`, error.message);
    }
    return res.status(statusCode).json({
        success: false,
        message:
            statusCode === 503
                ? "The AI service is temporarily unavailable or rate limited. Please try again."
                : statusCode === 502
                  ? "The AI service returned an invalid response. Please try again."
                  : statusCode === 400
                    ? error.message
                    : fallbackMessage,
    });
};

const createAndStartInterview = async (req, res) => {
    try {
        const {
            targetRole,
            interviewType = "Mixed",
            experienceLevel = "Fresher",
            difficulty = "Medium",
            answerMode = "Text",
            questionCount = 5,
            resumeId,
        } = req.body || {};

        if (
            typeof targetRole !== "string" ||
            !targetRole.trim() ||
            targetRole.trim().length > 120
        ) {
            return res.status(400).json({
                success: false,
                message: "Target role must be between 1 and 120 characters.",
            });
        }
        if (!interviewTypes.includes(interviewType)) {
            return res.status(400).json({ success: false, message: "Invalid interview type." });
        }
        if (!experienceLevels.includes(experienceLevel)) {
            return res.status(400).json({ success: false, message: "Invalid experience level." });
        }
        if (!difficulties.includes(difficulty)) {
            return res.status(400).json({ success: false, message: "Invalid difficulty." });
        }
        if (!answerModes.includes(answerMode)) {
            return res.status(400).json({ success: false, message: "Invalid answer mode." });
        }
        if (!Number.isInteger(questionCount) || questionCount < 3 || questionCount > 15) {
            return res.status(400).json({
                success: false,
                message: "Question count must be an integer between 3 and 15.",
            });
        }

        let resumeContext = "";
        let ownedResumeId = null;
        if (resumeId) {
            if (!mongoose.Types.ObjectId.isValid(resumeId)) {
                return res.status(400).json({ success: false, message: "Invalid resume ID." });
            }
            const resume = await Resume.findOne({
                _id: resumeId,
                userId: req.user._id,
            });
            if (!resume) {
                return res.status(404).json({ success: false, message: "Resume not found." });
            }

            ownedResumeId = resume._id;
            const skills = [
                ...(resume.analysisResult?.skills?.technical || []),
                ...(resume.analysisResult?.skills?.frameworks || []),
                ...(resume.analysisResult?.skills?.tools || []),
            ].join(", ");
            const projects = resume.extractedText
                .split(/\n+/)
                .filter((line) => /project|built|developed|implemented/i.test(line))
                .slice(0, 12)
                .join("\n");
            resumeContext = [
                `Detected role: ${resume.analysisResult?.detectedRole || "Not analyzed"}`,
                `Skills: ${skills || "Not extracted"}`,
                `Summary: ${resume.analysisResult?.summary || ""}`,
                `Resume projects and experience:\n${projects}`,
                `Resume text:\n${resume.extractedText.slice(0, 2500)}`,
            ].join("\n");
        }

        const questions = await generateInterviewQuestions({
            targetRole: targetRole.trim(),
            interviewType,
            experienceLevel,
            difficulty,
            questionCount,
            resumeContext,
        });

        const interview = await Interview.create({
            userId: req.user._id,
            resumeId: ownedResumeId,
            targetRole: targetRole.trim(),
            interviewType,
            experienceLevel,
            difficulty,
            answerMode,
            questionCount,
            questions,
            status: "in_progress",
            startedAt: new Date(),
        });

        return res.status(201).json({
            success: true,
            message: "Interview started successfully.",
            interview,
        });
    } catch (error) {
        return sendServiceError(res, error, "Unable to start the interview.");
    }
};

const getInterviewById = async (req, res) => {
    try {
        const interview = await ownedInterviewQuery(req.params.id, req.user._id);
        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found.",
            });
        }
        return res.status(200).json({ success: true, interview });
    } catch (error) {
        console.error("Interview lookup failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to load this interview.",
        });
    }
};

const getUserInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({ userId: req.user._id })
            .select(
                "targetRole interviewType experienceLevel difficulty questionCount status overallScore finalReport.generatedAt createdAt submittedAt"
            )
            .sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            interviews,
            total: interviews.length,
        });
    } catch (error) {
        console.error("Interview history lookup failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to load your interview history.",
        });
    }
};

const saveAnswer = async (req, res) => {
    try {
        const {
            questionId,
            answerText,
            transcript = "",
            answerModeUsed = "text",
        } = req.body || {};
        if (
            typeof questionId !== "string" ||
            !questionId ||
            typeof answerText !== "string" ||
            typeof transcript !== "string" ||
            !["text", "voice"].includes(answerModeUsed)
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a question ID and a valid text or voice answer.",
            });
        }

        const answer = (transcript || answerText).trim();
        if (!answer) {
            return res.status(400).json({
                success: false,
                message: "An answer is required before submitting.",
            });
        }
        if (answer.length > 10000) {
            return res.status(400).json({
                success: false,
                message: "Answers must be 10,000 characters or fewer.",
            });
        }

        const interview = await ownedInterviewQuery(req.params.id, req.user._id);
        if (!interview) {
            return res.status(404).json({ success: false, message: "Interview not found." });
        }
        if (interview.status !== "in_progress") {
            return res.status(409).json({
                success: false,
                message: "This interview is no longer accepting answers.",
            });
        }

        const question = interview.questions.find((item) => item.questionId === questionId);
        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found in this interview.",
            });
        }
        if (question.evaluation?.evaluatedAt) {
            return res.status(409).json({
                success: false,
                message: "An answer has already been submitted for this question.",
            });
        }

        const evaluation = await evaluateCandidateAnswer({
            questionText: question.text,
            category: question.category,
            difficulty: question.difficulty,
            expectedKeywords: question.expectedKeywords,
            answerText: answer,
            targetRole: interview.targetRole,
        });

        question.answerText = answerModeUsed === "text" ? answerText.trim() : "";
        question.transcript = answerModeUsed === "voice" ? answer : transcript.trim();
        question.answerModeUsed = answerModeUsed;
        question.answeredAt = new Date();
        question.evaluation = evaluation;
        await interview.save();

        return res.status(200).json({
            success: true,
            message: "Answer evaluated successfully.",
            question: {
                questionId,
                answerText: question.answerText,
                transcript: question.transcript,
                evaluation: question.evaluation,
            },
        });
    } catch (error) {
        return sendServiceError(res, error, "Unable to evaluate this answer.");
    }
};

const submitAndEvaluateInterview = async (req, res) => {
    try {
        const interview = await ownedInterviewQuery(req.params.id, req.user._id);
        if (!interview) {
            return res.status(404).json({ success: false, message: "Interview not found." });
        }
        if (interview.status === "evaluated") {
            return res.status(409).json({
                success: false,
                message: "This interview has already been submitted.",
            });
        }
        if (!interview.questions.some((question) => question.evaluation?.evaluatedAt)) {
            return res.status(400).json({
                success: false,
                message: "Submit at least one answer before ending the interview.",
            });
        }

        const reportResult = await generateFinalPerformanceReport({ interview });
        interview.status = "evaluated";
        interview.overallScore = reportResult.overallScore;
        interview.finalReport = reportResult.report;
        interview.submittedAt = new Date();
        await interview.save();

        return res.status(200).json({
            success: true,
            message: "Interview report generated.",
            interview,
        });
    } catch (error) {
        return sendServiceError(res, error, "Unable to generate the final report.");
    }
};

const deleteInterview = async (req, res) => {
    try {
        const interview = await ownedInterviewQuery(req.params.id, req.user._id);
        if (!interview) {
            return res.status(404).json({ success: false, message: "Interview not found." });
        }
        await interview.deleteOne();
        return res.status(200).json({
            success: true,
            message: "Interview deleted successfully.",
        });
    } catch (error) {
        console.error("Interview deletion failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to delete this interview.",
        });
    }
};

module.exports = {
    createAndStartInterview,
    getInterviewById,
    getUserInterviews,
    saveAnswer,
    submitAndEvaluateInterview,
    deleteInterview,
};
