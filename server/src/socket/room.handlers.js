// const crypto = require("crypto");
const Room = require("../models/Room");

function registerRoomHandlers(io, socket, rooms) {
  // Generate a unique Room ID
  // function generateRoomId() {
  //   let roomId;
  //   do {
  //     roomId = `CM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  //   } while (rooms.has(roomId));
    
  //   return roomId;
  // }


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

  // Release candidate when they leave
  if (socket.data.user.role === "candidate") {
    await Room.updateOne(
      {
        roomId,
        candidate: socket.data.user.id,
      },
      {
        $set: {
          candidate: null,
          status: "waiting",
          startedAt: null,
        },
      }
    );
  }

  socket.data.roomId = null;
  socket.data.callReady = false;

  io.to(roomId).emit("room:user-left", {
    socketId: socket.id,
    participants: members ? members.size : 0,
  });

  console.log(`${socket.id} left room ${roomId}`);
}

  /*
  // Leave current room
  async function leaveRoom(disconnecting = false) {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    const members = rooms.get(roomId);
    // Leave Socket.IO room during manual leave
    if (!disconnecting) {
      await socket.leave(roomId);
    }
    if (members) {
      members.delete(socket.id);
      if (members.size === 0) {
        rooms.delete(roomId);
      }
    }
    socket.data.roomId = null;
    socket.data.callReady = false;
    // Notify remaining participants
    io.to(roomId).emit("room:user-left", {
      socketId: socket.id,
      participants: members ? members.size : 0,
    });
    console.log(`${socket.id} left room ${roomId}`);
  }
  */

  /*
  // Create Room
  socket.on("room:create", async () => {
    if (socket.data.roomId) {
      return socket.emit("room:error", {
        message: "Leave your current room first",
      });
    }
    const roomId = generateRoomId();
    rooms.set(roomId, new Set([socket.id]));
    await socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.callReady = false;
    socket.emit("room:created", {
      roomId,
      participants: 1,
    });
    console.log(`${socket.id} created room ${roomId}`);
  });
  */

  // Join Room
  // socket.on("room:join", async (data) => {
  //   if(socket.data.roomId){
  //     return socket.emit("room:error", {
  //       message: "Leave your current room first",
  //     });
  //   }
  //   const roomId = data?.roomId?.trim().toUpperCase();
  //   if (!roomId || !rooms.has(roomId)) {
  //     return socket.emit("room:error", {
  //       message: "Room does not exist",
  //     });
  //   }
  //   const members = rooms.get(roomId);
  //   if (members.size >= 2) {
  //     return socket.emit("room:error", {
  //       message: "Room is full",
  //     });
  //   }
  //   await socket.join(roomId);
  //   members.add(socket.id);
  //   socket.data.roomId = roomId;
  //   socket.data.callReady = false;
  //   socket.emit("room:joined", {
  //     roomId,
  //     participants: members.size,
  //   });
  //   socket.to(roomId).emit("room:user-joined", {
  //     socketId: socket.id,
  //     participants: members.size,
  //   });
  //   console.log(`${socket.id} joined room ${roomId}`);
  // });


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
