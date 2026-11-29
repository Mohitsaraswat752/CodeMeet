const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const registerRoomHandlers = require("./room.handlers");
const registerCallHandlers = require("./call.handlers");

function initializeSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });
   // Authenticate socket connection
  io.use(async (socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie || "";

      const token = cookieHeader
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith("token="))
        ?.slice(6);

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(
        decodeURIComponent(token),
        process.env.JWT_SECRET
      );

      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.data.user = {
        id: user._id.toString(),
        role: user.role,
      };

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });
  const rooms = new Map();
  io.on("connection", (socket) => {
    console.log("Authenticated client connected:",socket.id,socket.data.user.role);

    registerRoomHandlers(io, socket, rooms);
    registerCallHandlers(io, socket);
    
    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
}

module.exports = initializeSocket;