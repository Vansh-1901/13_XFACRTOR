import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080 });

let clients = [];
let phoneClient = null; // phone sending data

wss.on("connection", (ws) => {
  clients.push(ws);
  console.log("Client connected. Total:", clients.length);

  ws.on("message", (msg) => {
    const data = JSON.parse(msg);

    // Identify phone
    if (data.type === "client-type" && data.payload === "phone") {
      phoneClient = ws;
      console.log("📱 Phone connected");
      broadcast({ type: "phone-connected" });
    }

    // Identify dashboard
    if (data.type === "client-type" && data.payload === "dashboard") {
      console.log("🖥 Dashboard connected");
      ws.send(
        JSON.stringify({
          type: "connection-status",
          payload: { deviceConnected: !!phoneClient },
        }),
      );
    }

    // When phone sends live motion
    if (data.type === "drone-update") {
      broadcast({
        type: "drone-update",
        payload: data.payload,
      });
    }
  });

  ws.on("close", () => {
    clients = clients.filter((c) => c !== ws);
    if (ws === phoneClient) {
      phoneClient = null;
      broadcast({ type: "phone-disconnected" });
    }
  });
});

// send to all dashboards
function broadcast(data) {
  clients.forEach((c) => {
    c.send(JSON.stringify(data));
  });
}

console.log("WS running on ws://localhost:8080");
