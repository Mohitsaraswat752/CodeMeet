const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        interviewId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Interview",
            required: true,
        },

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
            default: "Technical",
        },

        difficulty: {
            type: String,
            default: "Medium",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);