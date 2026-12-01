const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        originalName: {
            type: String,
            required: true,
        },
        mimeType: {
            type: String,
            default: "application/pdf",
        },
        fileSize: {
            type: Number,
            required: true,
        },
        filePath: {
            type: String,
        },
        extractedText: {
            type: String,
            required: true,
        },
        wordCount: {
            type: Number,
            default: 0,
        },
        status: {
            type: String,
            enum: ["uploaded", "analyzed", "failed"],
            default: "uploaded",
        },
        analysisResult: {
            summary: { type: String, default: "" },
            detectedRole: { type: String, default: "" },
            experienceLevel: { type: String, default: "" },
            skills: {
                technical: [{ type: String }],
                frameworks: [{ type: String }],
                tools: [{ type: String }],
                softSkills: [{ type: String }],
            },
            strengths: [{ type: String }],
            weaknesses: [{ type: String }],
            missingSections: [{ type: String }],
            projectSuggestions: [{ type: String }],
            revisionTopics: [{ type: String }],
            atsScore: { type: Number, min: 0, max: 100, default: null },
            atsFeedback: { type: String, default: "" },
            analyzedAt: { type: Date },
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
