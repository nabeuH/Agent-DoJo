# System Architecture — Claude Code and Codex Session Dashboard

## Overview

A real-time monitoring dashboard for Claude Code and Codex CLI sessions. Claude hook scripts fire on session lifecycle events and POST data to the dashboard API. Codex sessions are ingested by a local watcher that reads Codex state and rollout files. Both paths persist to SQLite and broadcast via WebSocket. The Next.js frontend renders live session state.

## System Diagram

```
Claude Code CLI
  ├── SessionStart hook  ──→  POST /api/hooks/session-start
  ├── UserPromptSubmit   ──→  POST /api/hooks/prompt-submit
  └── SessionEnd hook    ──→  POST /api/hooks/session-end

Codex CLI
  └── Local state + rollout files ──→ Codex watcher (server process)
                                               │
                                               ▼
                                     SQLite + WebSocket broadcast
                                               │
                                               ▼
                                         Browser clients
```

## Tech Stack

| Layer        | Technology                              |
|--------------|-----------------------------------------|
| Framework    | Next.js 14 (App Router)                 |
| Language     | TypeScript                              |
| Styling      | Tailwind CSS + shadcn/ui                |
| State        | Zustand                                 |
| Real-time    | WebSocket (ws library)                  |
| Database     | SQLite (better-sqlite3)                 |
| Server       | Custom server.ts (Next.js + WS on 3000) |
| Hook scripts | Plain Node.js .mjs (zero deps)          |
| Codex ingest | Local watcher over `~/.codex` state     |

## Project Structure

```
/Agents_Dashboard
├── server.ts                  # Custom Next.js + WebSocket server
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.mjs
├── data/                      # SQLite DB (gitignored)
├── hooks/                     # Claude Code hook scripts
│   ├── on-session-start.mjs
│   ├── on-prompt-submit.mjs
│   └── on-session-end.mjs
├── scripts/
│   └── install-hooks.ts       # Writes hook config to ~/.claude/settings.json
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout (dark mode, fonts)
│   │   ├── page.tsx           # Redirect to /dashboard
│   │   ├── dashboard/
│   │   │   └── page.tsx       # Main dashboard — grid of active sessions
│   │   ├── sessions/
│   │   │   └── [id]/
│   │   │       └── page.tsx   # Session detail — metadata + prompt timeline
│   │   ├── archive/
│   │   │   └── page.tsx       # Archive — table of closed sessions
│   │   └── api/
│   │       ├── sessions/
│   │       │   ├── route.ts   # GET all sessions
│   │       │   └── [id]/
│   │       │       └── route.ts # GET single session
│   │       └── hooks/
│   │           ├── session-start/
│   │           │   └── route.ts
│   │           ├── prompt-submit/
│   │           │   └── route.ts
│   │           └── session-end/
│   │               └── route.ts
│   ├── components/
│   │   ├── header.tsx
│   │   ├── session-card.tsx
│   │   ├── prompt-timeline.tsx
│   │   ├── session-table.tsx
│   │   ├── status-indicator.tsx
│   │   └── search-filter.tsx
│   ├── lib/
│   │   ├── db.ts              # SQLite schema + queries
│   │   ├── ws.ts              # WebSocket singleton + broadcast
│   │   └── utils.ts           # Shared utilities
│   ├── stores/
│   │   └── sessions.ts        # Zustand store
│   └── hooks/
│       └── use-websocket.ts   # React hook for WS connection
├── tests/
│   ├── db.test.ts
│   ├── api.test.ts
│   └── hooks.test.ts
└── docs/
    └── architecture.md
```

## Data Model

### Sessions Table

| Column      | Type    | Description                        |
|-------------|---------|------------------------------------|
| id          | TEXT PK | Session ID from Claude Code        |
| cwd         | TEXT    | Working directory                  |
| projectName | TEXT    | Derived from cwd (basename)        |
| startTime   | TEXT    | ISO 8601 timestamp                 |
| endTime     | TEXT    | ISO 8601 timestamp (nullable)      |
| status      | TEXT    | "active" or "closed"               |
| cliType     | TEXT    | "claude" or "codex"                |

### Prompts Table

| Column     | Type    | Description                   |
|------------|---------|-------------------------------|
| id         | INTEGER | Auto-increment PK             |
| sessionId  | TEXT FK | References sessions.id        |
| text       | TEXT    | Prompt text                   |
| timestamp  | TEXT    | ISO 8601 timestamp            |
| externalId | TEXT    | Stable source-specific key    |
| response   | TEXT    | Assistant response            |

## API Endpoints

| Method | Path                        | Description                |
|--------|-----------------------------|----------------------------|
| POST   | /api/hooks/session-start    | Hook: new session started  |
| POST   | /api/hooks/prompt-submit    | Hook: prompt submitted     |
| POST   | /api/hooks/session-end      | Hook: session ended        |
| GET    | /api/sessions               | List sessions (filter by status) |
| GET    | /api/sessions/[id]          | Get session with prompts   |

## WebSocket Protocol

The server broadcasts JSON messages to all connected clients:

```typescript
type WsMessage =
  | { type: "session:start"; session: Session }
  | { type: "session:prompt"; sessionId: string; prompt: Prompt; promptCount: number }
  | { type: "session:prompt-response"; sessionId: string; promptId: number; response: string }
  | { type: "session:end"; sessionId: string }
```

## Hook Scripts

Each Claude hook script:
1. Reads JSON from stdin
2. POSTs to `http://localhost:3000/api/hooks/<event>`
3. Exits 0 regardless of success/failure (never blocks Claude Code)

Codex integration does not currently rely on native CLI hooks. The server polls `~/.codex/state_5.sqlite`, `~/.codex/logs_1.sqlite`, and Codex rollout JSONL files to reconstruct session state, prompts, responses, and whether the backing CLI process is still active.

## Custom Server

`server.ts` creates an HTTP server, attaches both Next.js request handler and WebSocket upgrade handler. Single port 3000. The `ws.ts` module exports `initWebSocket(server)` and `broadcast(msg)`.

## UI Design Principles

- Dark mode only (zinc-900/950 backgrounds)
- Minimal, Linear/Vercel/Raycast inspired
- Rounded cards with subtle borders (zinc-800)
- Smooth transitions and animations
- Green pulse for active sessions
- Inter or Geist font
