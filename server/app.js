const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const resumeRoutes = require("./src/routes/resume.routes");
const interviewRoutes = require("./src/routes/interview.routes");
const authRoutes = require("./src/routes/auth.routes");
const roomRoutes = require("./src/routes/room.routes");
const { errorHandler } = require("./src/middleware/error.middleware");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/resumes", resumeRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "CodeMeet server is running successfully",
  });
});

app.use(errorHandler);

module.exports = app;
