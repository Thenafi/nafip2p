const socket = io();

// DOM elements
const joinSection = document.getElementById("join-section");
const callSection = document.getElementById("call-section");
const roomIdInput = document.getElementById("room-id");
const joinBtn = document.getElementById("join-btn");
const newRoomBtn = document.getElementById("new-room-btn");
const currentRoomIdSpan = document.getElementById("current-room-id");
const copyBtn = document.getElementById("copy-btn");
const leaveBtn = document.getElementById("leave-btn");
const localVideo = document.getElementById("local-video");
const remoteVideo = document.getElementById("remote-video");
const toggleVideoBtn = document.getElementById("toggle-video");
const toggleAudioBtn = document.getElementById("toggle-audio");
const connectionStatus = document.getElementById("connection-status");
const waitingMessage = document.getElementById("waiting-message");
const localPreview = document.getElementById("local-preview");
const localLabel = document.querySelector("#local-preview .video-label");

// WebRTC configuration
const configuration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

let localStream = null;
let peerConnection = null;
let currentRoomId = null;
let remoteUserId = null;
let videoEnabled = true;
let audioEnabled = true;

// Generate a random room ID
function generateRoomId() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

// Get room ID from URL
function getRoomIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("room");
}

// Update URL with room ID
function updateUrl(roomId) {
  const url = new URL(window.location);
  url.searchParams.set("room", roomId);
  window.history.pushState({}, "", url);
}

// Initialize local media stream
async function initLocalStream() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    localVideo.srcObject = localStream;
    if (localPreview) {
      localPreview.classList.remove("hidden");
    }
    if (localLabel) {
      localLabel.textContent = audioEnabled ? "You" : "You (Muted)";
    }
    connectionStatus.textContent = "Ready";
    return true;
  } catch (error) {
    console.error("Error accessing media devices:", error);
    alert("Could not access camera/microphone. Please grant permissions.");
    connectionStatus.textContent = "Error accessing media";
    return false;
  }
}

// Create peer connection
function createPeerConnection(targetUserId) {
  const pc = new RTCPeerConnection(configuration);

  // Add local stream tracks
  if (localStream) {
    localStream.getTracks().forEach((track) => {
      pc.addTrack(track, localStream);
    });
  }

  // Handle incoming tracks
  pc.ontrack = (event) => {
    console.log("Received remote track");
    if (event.streams && event.streams[0]) {
      remoteVideo.srcObject = event.streams[0];
      waitingMessage.style.display = "none";
      connectionStatus.textContent = "Connected";
    }
  };

  // Handle ICE candidates
  pc.onicecandidate = (event) => {
    if (event.candidate) {
      console.log("Sending ICE candidate");
      socket.emit("ice-candidate", {
        target: targetUserId,
        candidate: event.candidate,
      });
    }
  };

  // Handle connection state changes
  pc.onconnectionstatechange = () => {
    console.log("Connection state:", pc.connectionState);
    connectionStatus.textContent = pc.connectionState;

    if (pc.connectionState === "connected") {
      waitingMessage.style.display = "none";
    } else if (
      pc.connectionState === "failed" ||
      pc.connectionState === "disconnected"
    ) {
      connectionStatus.textContent = "Connection lost";
    }
  };

  return pc;
}

// Create and send offer
async function createOffer(targetUserId) {
  try {
    console.log("Creating offer for:", targetUserId);
    peerConnection = createPeerConnection(targetUserId);
    remoteUserId = targetUserId;

    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);

    socket.emit("offer", {
      target: targetUserId,
      offer: offer,
    });
  } catch (error) {
    console.error("Error creating offer:", error);
  }
}

// Handle incoming offer
async function handleOffer(offer, senderId) {
  try {
    console.log("Handling offer from:", senderId);
    peerConnection = createPeerConnection(senderId);
    remoteUserId = senderId;

    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);

    socket.emit("answer", {
      target: senderId,
      answer: answer,
    });
  } catch (error) {
    console.error("Error handling offer:", error);
  }
}

// Handle incoming answer
async function handleAnswer(answer, senderId) {
  try {
    console.log("Handling answer from:", senderId);
    await peerConnection.setRemoteDescription(
      new RTCSessionDescription(answer)
    );
  } catch (error) {
    console.error("Error handling answer:", error);
  }
}

// Handle ICE candidate
async function handleIceCandidate(candidate) {
  try {
    if (peerConnection) {
      await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    }
  } catch (error) {
    console.error("Error adding ICE candidate:", error);
  }
}

// Join room
async function joinRoom(roomId) {
  const success = await initLocalStream();
  if (!success) return;

  currentRoomId = roomId;
  updateUrl(roomId);
  socket.emit("join-room", roomId);

  // Add fullscreen classes
  document.body.classList.add("in-call");
  document.querySelector(".container").classList.add("fullscreen");

  joinSection.classList.add("hidden");
  callSection.classList.remove("hidden");
  currentRoomIdSpan.textContent = roomId;
}

// Leave room
function leaveRoom() {
  if (peerConnection) {
    peerConnection.close();
    peerConnection = null;
  }

  if (localStream) {
    localStream.getTracks().forEach((track) => track.stop());
    localStream = null;
  }

  remoteVideo.srcObject = null;
  localVideo.srcObject = null;

  if (localPreview) {
    localPreview.classList.add("hidden");
  }
  if (localLabel) {
    localLabel.textContent = "You";
  }

  // Remove fullscreen classes
  document.body.classList.remove("in-call");
  document.querySelector(".container").classList.remove("fullscreen");

  // Clear URL parameters
  window.history.pushState({}, "", window.location.pathname);

  joinSection.classList.remove("hidden");
  callSection.classList.add("hidden");
  waitingMessage.style.display = "block";

  currentRoomId = null;
  remoteUserId = null;

  location.reload();
}

// Event listeners
joinBtn.addEventListener("click", () => {
  const roomId = roomIdInput.value.trim() || generateRoomId();
  joinRoom(roomId);
});

newRoomBtn.addEventListener("click", () => {
  const roomId = generateRoomId();
  joinRoom(roomId);
});

roomIdInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    joinBtn.click();
  }
});

copyBtn.addEventListener("click", () => {
  // Copy the full URL with room ID
  const fullUrl = window.location.href;
  navigator.clipboard.writeText(fullUrl);
  copyBtn.textContent = "Copied URL!";
  setTimeout(() => {
    copyBtn.textContent = "Copy Room Link";
  }, 2000);
});

leaveBtn.addEventListener("click", leaveRoom);

toggleVideoBtn.addEventListener("click", () => {
  if (localStream) {
    videoEnabled = !videoEnabled;
    localStream.getVideoTracks().forEach((track) => {
      track.enabled = videoEnabled;
    });
    toggleVideoBtn.textContent = videoEnabled ? "📹" : "🚫";
    toggleVideoBtn.style.opacity = videoEnabled ? "1" : "0.5";
  }
});

toggleAudioBtn.addEventListener("click", () => {
  if (localStream) {
    audioEnabled = !audioEnabled;
    localStream.getAudioTracks().forEach((track) => {
      track.enabled = audioEnabled;
    });
    toggleAudioBtn.textContent = audioEnabled ? "🎤" : "🔇";
    toggleAudioBtn.style.opacity = audioEnabled ? "1" : "0.5";
    if (localLabel) {
      localLabel.textContent = audioEnabled ? "You" : "You (Muted)";
    }
  }
});

// Socket event listeners
socket.on("existing-users", (users) => {
  console.log("Existing users in room:", users);
  if (users.length > 0) {
    // Create offer to the first existing user
    createOffer(users[0]);
  }
});

socket.on("user-connected", (userId) => {
  console.log("New user connected:", userId);
  waitingMessage.textContent = "User joined! Connecting...";
});

socket.on("offer", async (data) => {
  await handleOffer(data.offer, data.sender);
});

socket.on("answer", async (data) => {
  await handleAnswer(data.answer, data.sender);
});

socket.on("ice-candidate", async (data) => {
  await handleIceCandidate(data.candidate);
});

socket.on("user-disconnected", (userId) => {
  console.log("User disconnected:", userId);
  if (userId === remoteUserId) {
    remoteVideo.srcObject = null;
    waitingMessage.style.display = "block";
    waitingMessage.textContent = "User left. Waiting for another user...";
    connectionStatus.textContent = "Waiting";

    if (peerConnection) {
      peerConnection.close();
      peerConnection = null;
      remoteUserId = null;
    }
  }
});

// Check for room ID in URL on page load
window.addEventListener("DOMContentLoaded", () => {
  const roomIdFromUrl = getRoomIdFromUrl();
  if (roomIdFromUrl) {
    roomIdInput.value = roomIdFromUrl;
    // Auto-join if there's a room in the URL
    // Uncomment the next line if you want to auto-join
    // joinRoom(roomIdFromUrl);
  }
});
