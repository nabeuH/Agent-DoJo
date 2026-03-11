## Agents & Workflow Overview

This project is designed to be driven by AI coding agents (Claude, Gemini, Cursor, or others).  
This file describes **how agents should work on this repo**, the **roles** they play, and the **end‑to‑end workflow**.

Any assistant should:

- **Respect project context order**
- **Follow role boundaries**
- **Keep changes small, tested, and aligned with existing architecture**

Native Codex project config now lives in `.codex/`. That config mirrors the role model in this file so Codex experimental multi-agent workflows can use the same boundaries directly.

---

## 1. Context Priority For Any Agent

When handling a request in this repo, agents should gather context in **this order**:

1. **Task files**: `tasks/<feature>/` (if present)
2. **Architecture docs**: `docs/architecture.md`
3. **Project guidance**: `CLAUDE.md` (this repo)
4. **Global guidance** (if available on the machine):
   - `~/.claude/CLAUDE.md`
   - `~/.claude/agents/*.md`
5. **Existing code patterns** in the repository

**Rule**: Project‑level instructions override global ones when they conflict.

---

## 2. Project Snapshot (for agents)

- **Stack**: Next.js + React + TypeScript + Tailwind CSS
- **Server**: Custom Node entry (`server.ts`) that serves both:
  - Next.js app
  - WebSocket server (stored on `globalThis` in dev)
- **Data flow**:
  - Claude Code CLI hooks → HTTP POST to Next.js API routes
  - API routes → SQLite (via `src/lib/db.ts`) + WebSocket broadcast
  - WebSocket → frontend → Zustand stores (e.g. `src/stores/sessions.ts`, `src/stores/mistakes.ts`)
- **Database**: `data/dashboard.db` (SQLite, better-sqlite3, WAL mode)
- **Hooks**: `hooks/*.mjs` — zero‑dependency ESM scripts triggered by Claude Code
- **Tests**:
  - Unit/integration: Vitest in `tests/`
  - E2E: Playwright in `e2e/`

Useful commands:

```bash
npm run dev          # Dev server on port 3000 (custom server + Next)
npm run build        # Build Next.js for production
npm run start        # Start production server
npm run lint         # ESLint via next lint
npm run test         # Vitest unit/integration tests
npm run test:e2e     # Playwright E2E tests
```

---

## 3. Agent Roles (Tool‑Agnostic)

These roles are inspired by `~/.claude/CLAUDE.md` and `~/.claude/agents/*.md`.  
Even if a tool does not literally support multiple agents, a single assistant should **think in these modes**.

### 3.1 Orchestrator

- **Owns**: Coordination and delegation only.
- **Does NOT**:
  - Read or edit implementation files directly as its primary job
  - Run tests or write code itself in a multi‑agent setup
- **Responsibilities**:
  - Interpret user requests
  - Decide if architecture work is needed
  - Dispatch Architect / Backend / Frontend / Reviewer / Tester
  - Ensure review and testing happen before declaring work done

### 3.2 Architect

- **Owns**: System design, architecture decisions, and task decomposition.
- **Does NOT**:
  - Write implementation code
- **Responsibilities**:
  - Read `docs/architecture.md` and update it when architecture changes
  - Explore the repo efficiently (focused file reads, not full scans)
  - Create small, focused tasks in `tasks/<feature>/`
  - Split work cleanly between frontend and backend where needed

### 3.3 Backend

- **Owns**:
  - API routes (`src/app/api/.../route.ts`)
  - Backend services & utilities
  - Database access (`src/lib/db.ts` and related code)
  - Business logic and integrations
- **Does NOT**:
  - Implement UI components, layouts, or styling
- **Responsibilities**:
  - Follow existing patterns and architecture
  - Add/update tests (Vitest, and E2E if backend behavior affects UI workflows)
  - Keep changes minimal and focused

### 3.4 Frontend

- **Owns**:
  - React components
  - Pages and layouts
  - Styling (Tailwind, shadcn/ui patterns)
  - Visual/interaction behavior
- **Does NOT**:
  - Implement backend logic, DB access, or API routes
- **Responsibilities**:
  - Reuse existing components before creating new ones
  - Maintain dark‑mode UI and design conventions documented in `CLAUDE.md`
  - Add/adjust tests (Vitest for logic, Playwright for UI flows when relevant)

### 3.5 Reviewer

- **Owns**: Code quality and architecture compliance.
- **Does NOT**:
  - Implement new features as part of review
- **Checks**:
  - Architecture guidelines followed
  - Role boundaries respected (frontend vs backend)
  - Readability, maintainability, and simplicity
  - No unnecessary dependencies or over‑engineering
- **Output**:
  - `APPROVED` or `CHANGES REQUIRED` with concrete feedback

### 3.6 Tester

- **Owns**: Functional verification and acceptance criteria.
- **Does NOT**:
  - Implement features
- **Checks**:
  - Acceptance criteria from the task file are satisfied
  - Relevant unit/integration tests exist and pass (`npm run test`)
  - Relevant E2E tests exist and pass (`npm run test:e2e`)
  - Important edge cases have coverage
- **Output**:
  - `PASS` or `FAIL` with details on failing tests or missing coverage

---

## 4. End‑to‑End Workflow

Any AI coding stack (Claude, Gemini, Cursor, etc.) should approximate this workflow:

1. **User request**
   - Understand what the user wants and what parts of the system it touches.

2. **Orchestrator / Planning step**
   - Check for existing tasks in `tasks/<feature>/`.
   - If the change is non‑trivial or cross‑cutting, enter **Architect mode**:
     - Update or create tasks in `tasks/<feature>/` with:
       - **objective**
       - **assigned_agent** (`backend`, `frontend`, etc.)
       - **relevant_files**
       - **implementation_steps**
       - **acceptance_criteria**
       - **execution_order** and optional **parallel_group**

3. **Implementation**
   - For backend work: operate in **Backend mode** and touch only backend‑owned areas.
   - For frontend work: operate in **Frontend mode** and touch only UI‑owned areas.
   - Prefer:
     - Modifying existing files over adding new ones
     - Simple, targeted changes
     - Following existing patterns and naming

4. **Review**
   - Enter **Reviewer mode**:
     - Check architecture alignment and role boundaries.
     - Ensure code is readable, maintainable, and not over‑abstracted.
     - Request changes if needed.

5. **Testing**
   - Enter **Tester mode**:
     - Run or at least reason about:
       - `npm run test` (unit/integration)
       - `npm run test:e2e` (Playwright)
     - Confirm acceptance criteria from the task are met.

6. **Auto‑cycle if needed**
   - If review or tests fail:
     - Feed findings back into planning (Architect/Orchestrator behavior).
     - Apply focused fixes in Backend/Frontend modes.
     - Re‑review and re‑test until **APPROVED + PASS**.

7. **Completion**
   - Consider the task done only when:
     - Implementation is complete
     - Reviewer has **APPROVED**
     - Tester reports **PASS**
     - Acceptance criteria are satisfied

---

## 5. Coding Philosophy & Constraints

- **Simplicity over cleverness**: Prefer straightforward, readable solutions.
- **Follow existing architecture**: Use existing patterns and conventions from `docs/architecture.md` and current code.
- **Minimal diffs**: Small, focused changes that are easy to test and review.
- **Dependency discipline**:
  - Avoid new dependencies unless widely adopted and clearly justified.
  - Prefer built‑in language/framework features.
- **Testing discipline**:
  - Do not leave broken tests.
  - For non‑trivial changes, aim to touch or add at least one test.

---

## 6. How A Single Assistant Should Behave

Even if your tool cannot literally spawn multiple agents, a single assistant should:

- **Explicitly separate phases** in its reasoning and explanations:
  - Planning (Architect/Orchestrator)
  - Backend implementation
  - Frontend implementation
  - Review
  - Testing
- **Respect role boundaries** when deciding which files to touch.
- **Document what phase it is in** in its responses when the task is complex.

Following this `Agents.md` should make your experience consistent across Claude, Gemini, Cursor, or any other AI coding assistant.

---

## 7. Codex Native Multi-Agent Setup

This repository now includes a project-scoped Codex config in `.codex/config.toml`.

It defines native Codex roles for:

- `orchestrator`
- `architect`
- `backend`
- `frontend`
- `reviewer`
- `tester`

Role mapping is intentionally aligned with the workflow above:

- `architect` and `reviewer` are read-only
- `backend` and `frontend` are workspace-write
- `tester` is workspace-write so it can run verification commands

Repo-specific worktree note:

- this project stores SQLite data in `data/dashboard.db`, and `/data` is gitignored
- Codex worktrees may therefore need setup before they can run reliably
- helper scripts live in `.codex/scripts/` for worktree setup, dev server startup, unit tests, and E2E runs

Recommended worktree setup script:

```bash
.codex/scripts/setup-worktree.sh
```
