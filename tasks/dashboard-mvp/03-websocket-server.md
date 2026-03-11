# Task: WebSocket Server and Custom Server

## Objective
Implement the WebSocket singleton module and the custom Next.js server that serves both HTTP and WebSocket on port 3000.

## Assigned Agent
Backend

## Relevant Files
- src/lib/ws.ts
- server.ts

## Implementation Steps

1. Create src/lib/ws.ts:
   - Import `WebSocketServer` from `ws`
   - Export `initWebSocket(server: http.Server)` — creates WSS attached to the HTTP server with path `/ws`
   - Export `broadcast(data: object)` — JSON.stringify and send to all connected clients
   - Handle connection/close events with logging
   - Store WSS instance in module-level variable (singleton)

2. Create server.ts:
   - Import `next` from `next`
   - Import `http` from `http`
   - Import `initWebSocket` from `src/lib/ws`
   - Create Next.js app with `next({ dev: process.env.NODE_ENV !== 'production' })`
   - Prepare the app, then create HTTP server
   - Attach Next.js request handler
   - Call `initWebSocket(server)`
   - Listen on PORT (env) or 3000
   - Log startup message

3. Add npm script: `"dev:server": "tsx watch server.ts"` and update `"dev"` script

## Acceptance Criteria
- Server starts on port 3000
- WebSocket connections accepted at ws://localhost:3000/ws
- broadcast() sends to all connected clients
- Next.js pages still render normally

## Execution Order
2

## Parallel Group
B
