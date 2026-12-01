const mongoose = require("mongoose");
const Resume = require("../models/Resume");
const {
    analyzeResumeText,
} = require("../service/aiService");
const { extractTextFromPDF } = require("../service/pdfService");

const findOwnedResume = (id, userId) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }

    return Resume.findOne({ _id: id, userId });
};

const uploadResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF resume.",
            });
        }

        const pdfHeader = Buffer.from("%PDF-");
        if (req.file.buffer.subarray(0, 1024).indexOf(pdfHeader) === -1) {
            return res.status(400).json({
                success: false,
                message: "The selected file is not a valid PDF.",
            });
        }

        let extracted;
        try {
            extracted = await extractTextFromPDF(req.file.buffer);
        } catch (error) {
            return res.status(422).json({
                success: false,
                message:
                    error.message.includes("Unable to extract readable text")
                        ? error.message
                        : "The PDF could not be read. Please upload a valid, text-based PDF.",
            });
        }

        const resume = await Resume.create({
            userId: req.user._id,
            originalName: req.file.originalname,
            mimeType: "application/pdf",
            fileSize: req.file.size,
            extractedText: extracted.text,
            wordCount: extracted.wordCount,
            status: "uploaded",
        });

        return res.status(201).json({
            success: true,
            message: "Resume uploaded and text extracted successfully.",
            data: {
                resumeId: resume._id,
                originalName: resume.originalName,
                numPages: extracted.numPages,
                wordCount: resume.wordCount,
                status: resume.status,
            },
        });
    } catch (error) {
        console.error("Resume upload failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Resume upload failed. Please try again.",
        });
    }
};

const getUserResumes = async (req, res) => {
    try {
        const resumes = await Resume.find({ userId: req.user._id })
            .select("-extractedText")
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, resumes });
    } catch (error) {
        console.error("Resume history lookup failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to load your resumes.",
        });
    }
};

const getResumeById = async (req, res) => {
    try {
        const resume = await findOwnedResume(req.params.id, req.user._id);
        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found.",
            });
        }

        return res.status(200).json({ success: true, resume });
    } catch (error) {
        console.error("Resume lookup failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to load this resume.",
        });
    }
};

const analyzeResume = async (req, res) => {
    try {
        const resume = await findOwnedResume(req.params.id, req.user._id);
        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found.",
            });
        }

        let analysisResult;
        try {
            analysisResult = await analyzeResumeText(resume.extractedText);
        } catch (error) {
            console.error("Resume analysis failed:", error.message);
            const statusCode = error.statusCode || 502;
            return res.status(statusCode).json({
                success: false,
                message:
                    statusCode === 503
                        ? "The AI analysis service is temporarily unavailable. Please try again."
                        : "Resume analysis failed. Please try again.",
            });
        }

        resume.analysisResult = analysisResult;
        resume.status = "analyzed";
        await resume.save();

        return res.status(200).json({
            success: true,
            message: "Resume analysis completed.",
            resume,
        });
    } catch (error) {
        console.error("Saving resume analysis failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to save resume analysis. Please try again.",
        });
    }
};

const deleteResume = async (req, res) => {
    try {
        const resume = await findOwnedResume(req.params.id, req.user._id);
        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found.",
            });
        }

        await resume.deleteOne();
        return res.status(200).json({
            success: true,
            message: "Resume deleted successfully.",
        });
    } catch (error) {
        console.error("Resume deletion failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to delete this resume.",
        });
    }
};

module.exports = {
    uploadResume,
    getUserResumes,
    getResumeById,
    analyzeResume,
    deleteResume,
};
