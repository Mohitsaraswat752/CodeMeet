const Room = require("../models/Room");

function registerRoomHandlers(io, socket, rooms) {
  
async function leaveRoom(disconnecting = false) {
  const roomId = socket.data.roomId;
  if (!roomId) return;

  const members = rooms.get(roomId);

  if (!disconnecting) {
    await socket.leave(roomId);
  }

  if (members) {
    members.delete(socket.id);

    if (members.size === 0) {
      rooms.delete(roomId);
    }
  }

 const userId = socket.data.user.id;
const role = socket.data.user.role;
let interviewerEndedRoom = false;
if (role === "candidate") {
  // Release candidate slot
  await Room.updateOne(
    {
      roomId,
      candidate: userId,
      status: "active",
    },
    {
      $set: {
        candidate: null,
        status: "waiting",
        startedAt: null,
      },
    }
  );
} else if (role === "interviewer") {
  // End room when interviewer leaves
  const result = await Room.updateOne(
    {
      roomId,
      interviewer: userId,
      status: { $ne: "completed" },
    },
    {
      $set: {
        candidate: null,
        status: "completed",
        endedAt: new Date(),
      },
    }
  );

  interviewerEndedRoom = result.modifiedCount > 0;
}

  socket.data.roomId = null;
  socket.data.callReady = false;

  io.to(roomId).emit("room:user-left", {
    socketId: socket.id,
    participants: members ? members.size : 0,
  });
  if (interviewerEndedRoom) {
  io.to(roomId).emit("room:completed", {
    message: "Interviewer left. Interview has ended.",
  });
}
  console.log(`${socket.id} left room ${roomId}`);
}

  // Join MongoDB Room
  socket.on("room:join", async (data) => {
    try {
      if (socket.data.roomId) {
        return socket.emit("room:error", {
          message: "Leave your current room first",
        });
      }

      const roomId = data?.roomId?.trim().toUpperCase();

      if (!roomId) {
        return socket.emit("room:error", {
          message: "Please provide a Room ID",
        });
      }

      const userId = socket.data.user.id;
      const role = socket.data.user.role;

      let room = await Room.findOne({ roomId });

      if (!room || room.status === "completed") {
        return socket.emit("room:error", {
          message: "Room does not exist or is completed",
        });
      }

      // Interviewer can only join their own room
      if (role === "interviewer") {
        if (room.interviewer.toString() !== userId) {
          return socket.emit("room:error", {
            message: "You are not authorized to join this room",
          });
        }
      }

      // Candidate can join only an available room
      else if (role === "candidate") {
        if (room.candidate && room.candidate.toString() !== userId) {
          return socket.emit("room:error", {
            message: "Room is already occupied by another candidate",
          });
        }

        if (!room.candidate) {
          room = await Room.findOneAndUpdate(
            {
              _id: room._id,
              candidate: null,
              status: "waiting",
            },
            {
              $set: {
                candidate: userId,
                status: "active",
                startedAt: new Date(),
              },
            },
            { returnDocument: "after" }
          );

          if (!room) {
            return socket.emit("room:error", {
              message: "Room is no longer available",
            });
          }
        }
      }

      else {
        return socket.emit("room:error", {
          message: "Invalid user role",
        });
      }

      const members = rooms.get(roomId) || new Set();

      if (members.size >= 2) {
        return socket.emit("room:error", {
          message: "Room is full",
        });
      }

      await socket.join(roomId);
      members.add(socket.id);
      rooms.set(roomId, members);

      socket.data.roomId = roomId;
      socket.data.callReady = false;

      socket.emit("room:joined", {
        roomId,
        participants: members.size,
        isInitiator: role === "interviewer",
      });

      socket.to(roomId).emit("room:user-joined", {
        socketId: socket.id,
        participants: members.size,
      });

      console.log(`${socket.id} joined room ${roomId} as ${role}`);
    } catch (error) {
      console.error("Room join error:", error);

      socket.emit("room:error", {
        message: "Unable to join room",
      });
    }
  });



  // Complete Interview
socket.on("room:complete", async () => {
  try {
    const roomId = socket.data.roomId;
    const userId = socket.data.user.id;

    if (!roomId || socket.data.user.role !== "interviewer") {
      return socket.emit("room:error", {
        message: "Only interviewer can complete the interview",
      });
    }

    const room = await Room.findOneAndUpdate(
      {
        roomId,
        interviewer: userId,
        status: { $ne: "completed" },
      },
      {
        $set: {
          status: "completed",
          endedAt: new Date(),
          candidate: null,
        },
      },
      { returnDocument: "after" }
    );

    if (!room) {
      return socket.emit("room:error", {
        message: "Unable to complete interview",
      });
    }

    io.to(roomId).emit("room:completed", {
      message: "Interview has been completed",
    });

  } catch (error) {
    console.error("Complete room error:", error);

    socket.emit("room:error", {
      message: "Unable to complete interview",
    });
  }
});


  // Manual Leave Room
  socket.on("room:leave", () => {
    leaveRoom();
  });


  // Handle unexpected disconnection
  socket.on("disconnect", () => {
    leaveRoom(true);
  });

  // Collaborative Code Synchronization
socket.on("code:update", (data) => {
    const roomId = socket.data.roomId;

    // User must be in a room
    if (!roomId || typeof data?.code !== "string") {
        return;
    }

    // Send updated code to other room members
    socket.to(roomId).emit("code:updated", {
        code: data.code
    });
});
}

module.exports = registerRoomHandlers;
