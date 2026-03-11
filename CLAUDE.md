# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Real-time monitoring dashboard for Claude Code CLI sessions. Hook scripts fire on session lifecycle events, POST to the dashboard API, which persists to SQLite and broadcasts via WebSocket. The Next.js frontend renders live session state.

## Commands

```bash
npm run dev          # Start dev server (tsx watch server.ts) on port 3000
npm run build        # Build Next.js for production
npm run start        # Start production server
npm run lint         # ESLint via next lint
npm run test         # Run all tests (vitest run)
npx vitest run tests/db.test.ts  # Run a single test file
npm run install-hooks  # Write hook config to ~/.claude/settings.json
npm run test:e2e     # Run all Playwright E2E tests
npx playwright test e2e/dashboard.spec.ts  # Run a single E2E test file
```

## Architecture

**Custom server** (`server.ts`): Creates an HTTP server that handles both Next.js requests and WebSocket connections on a single port (3000). The WebSocket server is stored on `globalThis` to survive Next.js hot reloads in dev mode.

**Data flow**: Claude Code hooks → HTTP POST to API routes → SQLite write + WebSocket broadcast → React frontend updates via Zustand store.

**Database** (`src/lib/db.ts`): SQLite via better-sqlite3, stored in `data/dashboard.db` (gitignored). Tables: `sessions`, `prompts`, `mistakes`. Uses WAL mode. Singleton pattern with lazy init.

**WebSocket** (`src/lib/ws.ts`): `initWebSocket(server)` called from server.ts, `broadcast(msg)` called from API routes. Messages follow `{ type: "session:start" | "session:prompt" | "session:end", ... }` protocol.

**Hook scripts** (`hooks/*.mjs`): Plain Node.js ESM files with zero dependencies. Read JSON from stdin, POST to localhost:3000, always exit 0. Hooks: `on-session-start`, `on-session-end`, `on-prompt-submit`, `on-prompt-response`, `on-mistake-log`.

**State management** (`src/stores/sessions.ts`): Zustand store. Connected to WebSocket via `src/hooks/use-websocket.ts`.

## E2E Tests

E2E tests use Playwright with Chromium. Configuration is in `playwright.config.ts`.

- **Test directory**: `e2e/`
- **Shared fixtures**: `e2e/fixtures.ts` — provides `seedSession`, `seedPrompt`, `seedMistake`, and `endSession` helpers for seeding test data via the API
- **Dev server**: Auto-starts via `npm run dev` when running tests (configured in playwright.config.ts `webServer`)
- **Test files**: `dashboard.spec.ts`, `archive.spec.ts`, `session-detail.spec.ts`, `workflow.spec.ts`, `mistakes.spec.ts`

## Key Conventions

- Path alias: `@/*` maps to `./src/*`
- Dark mode only UI (zinc-900/950 backgrounds)
- Styling: Tailwind CSS + shadcn/ui patterns (class-variance-authority, clsx, tailwind-merge)
- API routes use Next.js App Router conventions (`src/app/api/.../route.ts`)
- All timestamps are ISO 8601 strings
- Tests use vitest with globals enabled and node environment

## Pages

- `/` — redirects to `/dashboard`
- `/dashboard` — grid of active sessions
- `/sessions/[id]` — session detail with prompt timeline
- `/archive` — table of closed sessions
- `/workflow` — agent workflow visualization
- `/lessons` — agent learnings tracking (formerly /mistakes, which now redirects)
