# 🎥 P2P Video Call App

A simple, easy-to-use peer-to-peer video calling application built with Node.js, Express, Socket.io, and WebRTC. No login or registration required!

## ✨ Features

- 🚀 **Simple & Fast** - No login, no setup, just join and call
- 🔒 **Peer-to-Peer** - Direct WebRTC connections for better quality
- 🎨 **Clean UI** - Modern, responsive design
- 📹 **Camera Control** - Toggle video on/off
- 🎤 **Microphone Control** - Toggle audio on/off
- 🔗 **Easy Room Sharing** - Room ID in URL for easy link sharing
- 🪞 **Focused Layout** - Remote participant full-screen with a floating self preview
- 📱 **Mobile Friendly** - Works on desktop and mobile browsers

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start the server:**

   ```bash
   npm start
   ```

   For development with auto-reload:

   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

## 📖 How to Use

1. **Create a New Room:**

   - Click "Create New Room" button
   - A random room ID will be generated and added to the URL
   - Click "Copy Room Link" to copy the full URL and share it with the person you want to call

2. **Join an Existing Room:**

   - Paste the shared link in your browser (room ID is in the URL)
   - Or manually enter the room ID and click "Join Room"
   - Wait for the other person to join

3. **During the Call:**
   - Use the camera button (📹) to toggle video on/off
   - Use the microphone button (🎤) to toggle audio on/off
   - Your video appears as a floating preview while the other participant fills the screen
   - Click "Copy Room Link" to copy and share the full URL with others
   - Click "Leave Room" to end the call

## 🏗️ Project Structure

```
nafip2p/
├── server.js           # Express & Socket.io server
├── package.json        # Dependencies and scripts
├── public/
│   ├── index.html     # Main HTML page
│   ├── client.js      # WebRTC & Socket.io client logic
│   └── style.css      # Styles
└── README.md          # This file
```

## 🔧 Technology Stack

- **Backend:**

  - Node.js
  - Express.js
  - Socket.io (for signaling)

- **Frontend:**
  - HTML5
  - CSS3
  - Vanilla JavaScript
  - WebRTC API

## 🌐 How It Works

1. **Signaling Server:** Socket.io manages room connections and relays WebRTC signaling messages (offers, answers, ICE candidates)

2. **WebRTC Connection:** Once signaling is complete, a direct peer-to-peer connection is established between browsers

3. **Media Streaming:** Audio and video streams are transmitted directly between peers without going through the server

## 🔒 Privacy & Security

- Video and audio streams are transmitted peer-to-peer
- The server only facilitates the initial connection (signaling)
- No data is stored on the server
- Room IDs are temporary and exist only while users are connected

## 🐛 Troubleshooting

**Camera/Microphone not working:**

- Make sure you've granted browser permissions for camera and microphone
- Check if another application is using your camera
- Try refreshing the page

**Cannot connect to peer:**

- Make sure both users are in the same room
- Check your internet connection
- Some corporate networks may block WebRTC connections

**Poor video quality:**

- Check your internet connection speed
- Close other applications using bandwidth
- Try disabling video and using audio only

## 📝 Configuration

You can change the server port by setting the `PORT` environment variable:

```bash
PORT=8080 npm start
```

## 🚀 Deployment

For production deployment, consider:

1. Using HTTPS (required for camera/microphone access on most browsers)
2. Using a TURN server for connections behind restrictive firewalls
3. Setting up proper error logging
4. Adding rate limiting to prevent abuse

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Feel free to submit issues or pull requests if you have suggestions for improvements!

## ⚠️ Browser Compatibility

This app works best on:

- Chrome/Chromium (v80+)
- Firefox (v75+)
- Safari (v13+)
- Edge (v80+)

WebRTC support required.
