import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";

// Use globalThis to persist the WebSocket server instance across module reloads.
// Next.js API routes may re-import this module in a fresh module context (especially
// in dev mode with hot reload), which would reset a plain module-level variable to null.
// By storing on globalThis, the instance initialized in server.ts remains accessible
// from API route handlers running in the same process.
const globalAny = globalThis as unknown as { __wss?: WebSocketServer };

export function initWebSocket(server: Server): WebSocketServer {
  if (globalAny.__wss) return globalAny.__wss;

  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    console.log("[WS] Client connected. Total:", wss.clients.size);

    ws.on("close", () => {
      console.log("[WS] Client disconnected. Total:", wss.clients.size);
    });

    ws.on("error", (err) => {
      console.error("[WS] Client error:", err.message);
    });
  });

  globalAny.__wss = wss;
  console.log("[WS] WebSocket server initialized on /ws");
  return wss;
}

export function broadcast(data: object): void {
  const wss = globalAny.__wss;
  if (!wss) {
    console.warn("[WS] broadcast called but WebSocket server not initialized");
    return;
  }

  const message = JSON.stringify(data);
  let sent = 0;

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
      sent++;
    }
  });

  console.log(`[WS] Broadcast "${(data as { type?: string }).type}" to ${sent} client(s)`);
}
