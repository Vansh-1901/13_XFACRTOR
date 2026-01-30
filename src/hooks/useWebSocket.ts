import { useEffect, useRef, useState, useCallback } from "react";

// Simple WebSocket connection for the dashboard
export const useWebSocket = () => {
  const [connected, setConnected] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);

  const WS_URL = import.meta.env.VITE_WS_URL;

  const connect = useCallback(() => {
    console.log("🖥 Dashboard connecting →", WS_URL);

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("🖥 Dashboard connected");
      setConnected(true);
    };

    ws.onclose = () => {
      console.log("🔌 WS closed, reconnecting...");
      setConnected(false);

      setTimeout(connect, 2000);
    };
  }, [WS_URL]);

  useEffect(() => {
    connect();
    return () => wsRef.current?.close();
  }, [connect]);

  return { connected };
};
