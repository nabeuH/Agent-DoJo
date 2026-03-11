# Task: Database Layer

## Objective
Implement SQLite database schema, initialization, and query functions in src/lib/db.ts.

## Assigned Agent
Backend

## Relevant Files
- src/lib/db.ts

## Implementation Steps

1. Create src/lib/db.ts
2. Import better-sqlite3
3. Initialize DB at data/dashboard.db (create data/ dir if missing)
4. Create tables with WAL mode:
   ```sql
   CREATE TABLE IF NOT EXISTS sessions (
     id TEXT PRIMARY KEY,
     cwd TEXT NOT NULL,
     projectName TEXT NOT NULL,
     startTime TEXT NOT NULL,
     endTime TEXT,
     status TEXT NOT NULL DEFAULT 'active'
   );

   CREATE TABLE IF NOT EXISTS prompts (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     sessionId TEXT NOT NULL REFERENCES sessions(id),
     text TEXT NOT NULL,
     timestamp TEXT NOT NULL
   );
   ```
5. Export query functions:
   - `createSession(id, cwd, projectName, startTime)` — insert session
   - `endSession(id, endTime)` — set endTime and status='closed'
   - `addPrompt(sessionId, text, timestamp)` — insert prompt, return prompt object
   - `getSession(id)` — get session with its prompts array
   - `getAllSessions(status?: string)` — get all sessions, optional filter by status, include prompt count
   - `getPromptCount(sessionId)` — return count of prompts for a session
6. Use prepared statements for performance

## Acceptance Criteria
- Tables created on first import
- All CRUD operations work correctly
- WAL mode enabled
- projectName derived from cwd (path.basename)

## Execution Order
2

## Parallel Group
B
