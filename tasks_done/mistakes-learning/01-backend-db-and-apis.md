# Task: Backend - Database Schema, API Routes, and Hook

## Objective
Add the `mistakes` table to the database, create all query functions, build the API routes (hook + REST), create the hook script, and update the hook installer.

## Assigned Agent
backend

## Relevant Files
- src/lib/db.ts (modify - add table + query functions)
- src/lib/utils.ts (modify - add Mistake type + WsMessage variant)
- src/app/api/hooks/mistake-log/route.ts (create)
- src/app/api/mistakes/route.ts (create)
- hooks/on-mistake-log.mjs (create)
- scripts/install-hooks.ts (modify - add new hook)

## Implementation Steps

### 1. Database Schema (src/lib/db.ts)

Add to the CREATE TABLE block in getDb():

```sql
CREATE TABLE IF NOT EXISTS mistakes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sessionId TEXT REFERENCES sessions(id),
  agent TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  lesson TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  timestamp TEXT NOT NULL,
  resolved INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_mistakes_agent ON mistakes(agent);
CREATE INDEX IF NOT EXISTS idx_mistakes_severity ON mistakes(severity);
CREATE INDEX IF NOT EXISTS idx_mistakes_resolved ON mistakes(resolved);
```

### 2. Query Functions (src/lib/db.ts)

Add these functions following existing patterns (prepare + run/get/all):

- `addMistake(data: { sessionId?: string; agent: string; category: string; description: string; lesson: string; severity: string }): Mistake`
  - Sets timestamp to now, resolved to 0
  - Returns the inserted row

- `getMistakes(filters?: { agent?: string; category?: string; severity?: string; resolved?: number }): Mistake[]`
  - Builds WHERE clause dynamically based on provided filters
  - Orders by timestamp DESC

- `getMistakeById(id: number): Mistake | null`

- `resolveMistake(id: number): Mistake | null`
  - Sets resolved = 1

- `getMistakeStats(): { total: number; bySeverity: Record<string, number>; byAgent: Record<string, number>; resolved: number; unresolved: number }`
  - Use COUNT + GROUP BY queries

Add the Mistake interface to the types section at bottom of db.ts:
```typescript
interface Mistake {
  id: number;
  sessionId: string | null;
  agent: string;
  category: string;
  description: string;
  lesson: string;
  severity: string;
  timestamp: string;
  resolved: number;
}
```

### 3. Types (src/lib/utils.ts)

Add to the file:
```typescript
export interface Mistake {
  id: number;
  sessionId: string | null;
  agent: string;
  category: string;
  description: string;
  lesson: string;
  severity: string;
  timestamp: string;
  resolved: number;
}
```

Add to the WsMessage union type:
```typescript
| { type: "mistake:new"; mistake: Mistake }
| { type: "mistake:resolved"; mistakeId: number }
```

### 4. Hook API Route (src/app/api/hooks/mistake-log/route.ts)

Follow the pattern from src/app/api/hooks/prompt-submit/route.ts:
- POST handler
- Extract: session_id (optional), agent, category, description, lesson, severity
- Validate required fields: agent, category, description, lesson
- Default severity to "medium" if not provided
- Call addMistake()
- Broadcast { type: "mistake:new", mistake }
- Return { ok: true, mistake }

### 5. REST API Route (src/app/api/mistakes/route.ts)

GET handler:
- Read query params: agent, category, severity, resolved
- Call getMistakes() with filters
- Also call getMistakeStats()
- Return { mistakes, stats }

POST handler:
- Same as hook route - extract fields, validate, insert, broadcast
- Return { ok: true, mistake }

### 6. Hook Script (hooks/on-mistake-log.mjs)

Follow the exact pattern from hooks/on-prompt-submit.mjs:
- Read JSON from stdin
- Extract: session_id, agent, category, description, lesson, severity
- POST to /api/hooks/mistake-log
- Always exit 0

### 7. Hook Installer (scripts/install-hooks.ts)

Note: The Claude Code hook system does not have a built-in "MistakeLog" event. This hook would need to be triggered manually or via a custom mechanism. For now, add a comment in the installer noting this is available as a manual hook, and export the script path. Add to hookConfigs:

```typescript
// Note: MistakeLog is a custom hook - invoke manually via the on-mistake-log.mjs script
// It is not auto-triggered by Claude Code events
```

Actually, since there is no Claude Code event for mistake logging, skip modifying install-hooks.ts. The hook script is still useful for manual/scripted invocation but should not be registered as an auto-trigger.

## Acceptance Criteria
- mistakes table is created on DB init
- All 5 query functions work correctly
- POST /api/hooks/mistake-log inserts and broadcasts
- GET /api/mistakes returns filtered results + stats
- POST /api/mistakes inserts and broadcasts
- hooks/on-mistake-log.mjs follows existing hook pattern
- All types are properly exported

## Execution Order
1

## Parallel Group
A
