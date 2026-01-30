export default {
  async fetch(request, env) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("WS server", { status: 200 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    server.accept();

    // Track device + dashboard
    server.isDevice = false;
    server.isDashboard = false;

    // Store connected sockets
    if (!env.SOCKETS) env.SOCKETS = [];

    env.SOCKETS.push(server);

    server.addEventListener("message", (event) => {
      try {
        const msg = JSON.parse(event.data);

        // Identify device vs dashboard
        if (msg.type === "client-type") {
          if (msg.payload === "device") {
            server.isDevice = true;
          } else if (msg.payload === "dashboard") {
            server.isDashboard = true;
          }
          return;
        }

        // Relay device movement → dashboard
        if (msg.type === "device-data" && server.isDevice) {
          for (let sock of env.SOCKETS) {
            if (sock.isDashboard) {
              sock.send(
                JSON.stringify({
                  type: "drone-update",
                  payload: msg.payload,
                }),
              );
            }
          }
        }
      } catch (err) {
        console.error("WS Error:", err);
      }
    });

    server.addEventListener("close", () => {
      env.SOCKETS = env.SOCKETS.filter((s) => s !== server);
    });

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  },
};
