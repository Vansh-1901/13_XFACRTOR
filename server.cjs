const WebSocket = require("ws");
const http = require("http");

const PORT = 8081;

// Create HTTP server (required for Cloudflare)
const server = http.createServer();

// Attach WebSocket server
const wss = new WebSocket.Server({ server });

server.listen(PORT, () => {
  console.log(`🟢 WebSocket server running on ws://localhost:${PORT}`);
});

// Simple echo server for testing - broadcasts received messages to all clients
wss.on("connection", (ws) => {
  console.log("🔌 New client connected");

  ws.on("message", (msg) => {
    // Echo the message back to all connected clients
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(msg.toString());
      }
    });
  });

  ws.on("close", () => {
    console.log("🔌 Client disconnected");
  });
});
