# System Architecture — Agent Dojo

## Overview

Agent Dojo is a real-time operations dashboard for Claude Code and Codex CLI work. It ingests Claude lifecycle hooks and Codex rollout/state files, persists everything in SQLite, broadcasts live changes over WebSocket, and renders operational views in Next.js.

The app now covers more than session monitoring:

- live active-session triage
- archive search and analytics
- learnings capture and workflow feedback
- persisted projects and task-board planning
- workflow snapshot storage for shared agent config

## Runtime Flow

### Claude ingestion

```text
Claude Code hook scripts
  -> POST /api/hooks/session-start
  -> POST /api/hooks/prompt-submit
  -> POST /api/hooks/prompt-response
  -> POST /api/hooks/session-end
  -> POST /api/hooks/mistake-log
      -> SQLite writes
      -> WebSocket broadcast
      -> Browser stores update
```

### Codex ingestion

```text
~/.codex/state_5.sqlite
~/.codex/logs_1.sqlite
rollout JSONL files
  -> src/lib/codex.ts watcher
  -> session/prompt sync into SQLite
  -> WebSocket broadcast
  -> Browser stores update
```

The Codex watcher caches rollout metadata so unchanged files are not reparsed on every poll.

## Server Model

- `server.ts` starts Next.js and the WebSocket server on the same HTTP server.
- `src/lib/ws.ts` stores the `WebSocketServer` on `globalThis` so it survives dev hot reloads.
- `src/lib/codex.ts` starts automatically unless `DISABLE_CODEX_WATCHER=1`.

## Data Storage

SQLite lives at:

- `data/dashboard.db` by default
- `DASHBOARD_DB_PATH` when overridden, including Playwright runs

The database layer is centralized in `src/lib/db.ts`.

### Core tables

- `sessions`
  - lifecycle state for Claude and Codex sessions
  - stores `cliType`, transcript/log paths, and latest prompt/response timestamps
- `prompts`
  - per-session prompt history
  - supports `externalId` for stable Codex sync
  - stores assistant `response`
- `lessons`
  - agent learnings log
  - supports `resolved` and `applied`
  - can store prompt/response context

### Planning and workflow tables

- `projects`
  - persisted project records for `/projects`
- `task_board_cards`
  - shared planning cards for `/task-board`
- `saved_views`
  - persisted dashboard saved filters
- `workflow_snapshots`
  - app-owned snapshots of shared workflow config from `~/Agents`

## Frontend State

### Sessions

`src/stores/sessions.ts` owns:

- fetched session lists
- WebSocket connection state
- last sync time
- unread response tracking

The dashboard and archive fetch from `/api/sessions` using query filters, while WebSocket messages incrementally update the store.

### Lessons

`src/stores/mistakes.ts` owns:

- lesson list and stats
- lesson deletion
- resolved/applied updates

## API Surface

### Session APIs

- `GET /api/sessions`
  - supports status, search, CLI type, lessons filter, stale filter, awaiting-response filter, prompt-count bounds, and sort mode
- `GET /api/sessions/[id]`
  - returns a single session with prompts
- `GET /api/sessions/[id]/prompts/nearest`
  - finds the prompt closest to a timestamp

### Hook APIs

- `POST /api/hooks/session-start`
- `POST /api/hooks/prompt-submit`
- `POST /api/hooks/prompt-response`
- `POST /api/hooks/session-end`
- `POST /api/hooks/mistake-log`

### Learnings APIs

- `GET /api/lessons`
- `POST /api/lessons`
- `PATCH /api/lessons`
  - supports `resolved` and `applied`
- `DELETE /api/lessons`
- `/api/mistakes`
  - backward-compatible proxy to `/api/lessons`

### Planning APIs

- `GET /api/projects`
- `GET /api/projects/[slug]`
- `GET/POST/PATCH/DELETE /api/task-board`
- `GET/POST/DELETE /api/saved-views`

### Workflow and system APIs

- `GET /api/workflow-snapshots`
- `POST /api/session-actions`
  - opens directories or logs via the host OS
- `POST /api/test/reset`
  - non-production helper for local test cleanup

## UI Routes

- `/dashboard`
  - active-session operations view
  - latest-activity sorting
  - health states, alerts, saved views, command palette, unread responses, connection state
- `/sessions/[id]`
  - session metadata, live prompt timeline, session summary, open-directory/open-log actions
- `/archive`
  - closed sessions with server-backed filters
- `/lessons`
  - learnings list, stats, form entry, resolved/applied workflow
- `/task-board`
  - persisted Trello-style board backed by SQLite
- `/projects`
  - persisted project overview
- `/projects/[slug]`
  - project detail plus project intelligence
- `/workflow`
  - workflow diagram, evolution diagram, and stored workflow snapshots

## WebSocket Protocol

Current broadcast messages:

```ts
type WsMessage =
  | { type: "session:start"; session: Session }
  | { type: "session:prompt"; sessionId: string; prompt: Prompt; promptCount: number }
  | { type: "session:prompt-response"; sessionId: string; promptId: number; response: string }
  | { type: "session:end"; sessionId: string }
  | { type: "lesson:new"; lesson: Lesson }
  | { type: "lesson:deleted"; lessonId: number };
```

## Testing

### Unit/integration

- Vitest in `tests/`
- covers DB behavior, hooks, Claude response extraction, Codex rollout parsing, and lessons API behavior

### End-to-end

- Playwright in `e2e/`
- runs the app on port `3100`
- uses an isolated temp DB via `DASHBOARD_DB_PATH`
- disables Codex watcher and lesson sync during E2E

Covered routes include:

- dashboard
- archive
- session detail
- lessons
- workflow
- projects
- task board
- theme behavior

## Notable Implementation Details

- The UI supports both light and dark themes. Older docs that describe the app as dark-only are outdated.
- Workflow config is no longer read only at render-time from disk; snapshots are stored in app data and rendered from there.
- Planning data is no longer intended to be browser-local state; the task board and projects now share persisted storage.
