# Task: Zustand Store and WebSocket Hook

## Objective
Implement the client-side state management store and WebSocket connection hook.

## Assigned Agent
Frontend

## Relevant Files
- src/stores/sessions.ts
- src/hooks/use-websocket.ts
- src/lib/utils.ts

## Implementation Steps

1. Create src/lib/utils.ts:
   - Export `cn()` function (clsx + tailwind-merge) — likely already created by shadcn init
   - Export `formatDuration(startTime: string, endTime?: string)` — returns human readable duration
   - Export `formatTimestamp(iso: string)` — returns formatted time string
   - Export type definitions:
     ```typescript
     export interface Session {
       id: string;
       cwd: string;
       projectName: string;
       startTime: string;
       endTime?: string;
       status: "active" | "closed";
       promptCount?: number;
       prompts?: Prompt[];
     }
     export interface Prompt {
       id: number;
       sessionId: string;
       text: string;
       timestamp: string;
     }
     export type WsMessage =
       | { type: "session:start"; session: Session }
       | { type: "session:prompt"; sessionId: string; prompt: Prompt }
       | { type: "session:end"; sessionId: string };
     ```

2. Create src/stores/sessions.ts:
   - Zustand store with state:
     - sessions: Session[]
     - loading: boolean
   - Actions:
     - fetchSessions(status?: string) — GET /api/sessions
     - addSession(session) — prepend to list
     - updateSessionPrompt(sessionId, prompt) — increment promptCount, update lastPrompt
     - closeSession(sessionId) — set status to closed
   - Use `create` from zustand

3. Create src/hooks/use-websocket.ts:
   - Custom React hook that connects to ws://localhost:3000/ws
   - On message, parse JSON and dispatch to Zustand store actions
   - Auto-reconnect on close (with 3 second delay)
   - Cleanup on unmount
   - Use useEffect + useRef for WebSocket instance

## Acceptance Criteria
- Store correctly manages session state
- WebSocket hook connects and processes all 3 message types
- Auto-reconnect works
- Types are shared between components

## Execution Order
4

## Parallel Group
D
