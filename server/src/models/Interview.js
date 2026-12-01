const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
    questionId: {
        type: String,
        required: true,
    },
    text: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        enum: ["Technical", "Problem-Solving", "Project-Based", "Behavioral", "HR", "Situational"],
        default: "Technical",
    },
    difficulty: {
        type: String,
        enum: ["Easy", "Medium", "Hard"],
        default: "Medium",
    },
    expectedKeywords: [{ type: String }],
    answerText: {
        type: String,
        default: "",
    },
    transcript: {
        type: String,
        default: "",
    },
    answerModeUsed: {
        type: String,
        enum: ["text", "voice"],
        default: "text",
    },
    answeredAt: {
        type: Date,
    },
    evaluation: {
        score: { type: Number, min: 0, max: 100, default: null },
        technicalAccuracy: { type: Number, min: 0, max: 100, default: null },
        clarityAndStructure: { type: Number, min: 0, max: 100, default: null },
        completeness: { type: Number, min: 0, max: 100, default: null },
        correctness: { type: Number, min: 0, max: 100, default: null },
        technicalDepth: { type: Number, min: 0, max: 100, default: null },
        relevance: { type: Number, min: 0, max: 100, default: null },
        clarity: { type: Number, min: 0, max: 100, default: null },
        problemSolving: { type: Number, min: 0, max: 100, default: null },
        communication: { type: Number, min: 0, max: 100, default: null },
        feedback: { type: String, default: "" },
        strengths: [{ type: String }],
        weaknesses: [{ type: String }],
        missingPoints: [{ type: String }],
        missingKeywords: [{ type: String }],
        improvementSuggestions: [{ type: String }],
        sampleAnswer: { type: String, default: "" },
        suggestedAnswer: { type: String, default: "" },
        evaluatedAt: { type: Date },
    },
});

const interviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        resumeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Resume",
        },
        targetRole: {
            type: String,
            required: true,
            trim: true,
        },
        interviewType: {
            type: String,
            enum: ["Technical", "HR", "Mixed"],
            default: "Mixed",
        },
        experienceLevel: {
            type: String,
            enum: ["Fresher", "Beginner", "Experienced"],
            default: "Fresher",
        },
        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            default: "Medium",
        },
        answerMode: {
            type: String,
            enum: ["Text", "Voice", "Mixed"],
            default: "Text",
        },
        questionCount: {
            type: Number,
            default: 5,
            min: 3,
            max: 15,
        },
        questions: [questionSchema],
        status: {
            type: String,
            enum: ["configured", "in_progress", "submitted", "evaluated"],
            default: "configured",
        },
        overallScore: {
            type: Number,
            min: 0,
            max: 100,
            default: null,
        },
        finalReport: {
            summary: { type: String, default: "" },
            technicalScore: { type: Number, default: null },
            behavioralScore: { type: Number, default: null },
            communicationScore: { type: Number, default: null },
            problemSolvingScore: { type: Number, default: null },
            technicalKnowledgeAssessment: { type: String, default: "" },
            communicationAssessment: { type: String, default: "" },
            problemSolvingAssessment: { type: String, default: "" },
            strengths: [{ type: String }],
            weaknesses: [{ type: String }],
            revisionTopics: [{ type: String }],
            studyPlan: [{ type: String }],
            improvementSuggestions: [{ type: String }],
            readinessAssessment: { type: String, default: "" },
            strongestAreas: [{ type: String }],
            weakestAreas: [{ type: String }],
            improvementPlan: [{ type: String }],
            hiringRecommendation: { type: String, default: "" },
            generatedAt: { type: Date },
        },
        startedAt: { type: Date },
        submittedAt: { type: Date },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Interview", interviewSchema);
