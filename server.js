const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Store rooms and their participants
const rooms = new Map();

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  // Join a room
  socket.on("join-room", (roomId) => {
    socket.join(roomId);

    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }

    const room = rooms.get(roomId);
    room.add(socket.id);

    console.log(`Socket ${socket.id} joined room ${roomId}`);
    console.log(`Room ${roomId} now has ${room.size} participant(s)`);

    // Notify others in the room
    socket.to(roomId).emit("user-connected", socket.id);

    // Send list of existing users to the new user
    const otherUsers = Array.from(room).filter((id) => id !== socket.id);
    socket.emit("existing-users", otherUsers);
  });

  // Relay WebRTC signaling messages
  socket.on("offer", (data) => {
    console.log(`Relaying offer from ${socket.id} to ${data.target}`);
    io.to(data.target).emit("offer", {
      offer: data.offer,
      sender: socket.id,
    });
  });

  socket.on("answer", (data) => {
    console.log(`Relaying answer from ${socket.id} to ${data.target}`);
    io.to(data.target).emit("answer", {
      answer: data.answer,
      sender: socket.id,
    });
  });

  socket.on("ice-candidate", (data) => {
    console.log(`Relaying ICE candidate from ${socket.id} to ${data.target}`);
    io.to(data.target).emit("ice-candidate", {
      candidate: data.candidate,
      sender: socket.id,
    });
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);

    // Remove from all rooms
    rooms.forEach((participants, roomId) => {
      if (participants.has(socket.id)) {
        participants.delete(socket.id);
        socket.to(roomId).emit("user-disconnected", socket.id);

        // Clean up empty rooms
        if (participants.size === 0) {
          rooms.delete(roomId);
        }
      }
    });
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
