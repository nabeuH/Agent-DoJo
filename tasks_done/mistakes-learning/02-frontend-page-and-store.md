# Task: Frontend - Mistakes Page, Store, and Navigation

## Objective
Build the Mistakes page with filtering, stats, real-time updates, and the ability to add/resolve mistakes. Add navigation link.

## Assigned Agent
frontend

## Relevant Files
- src/stores/mistakes.ts (create)
- src/app/mistakes/page.tsx (create)
- src/components/header.tsx (modify - add nav link)
- src/hooks/use-websocket.ts (modify - handle mistake WS events)
- src/lib/utils.ts (read - use Mistake type)

## Dependencies
- Task 01 must be completed first (DB, APIs, types)

## Implementation Steps

### 1. Zustand Store (src/stores/mistakes.ts)

Follow the pattern from src/stores/sessions.ts:

```typescript
interface MistakesState {
  mistakes: Mistake[];
  stats: MistakeStats | null;
  loading: boolean;
  fetchMistakes: (filters?: MistakeFilters) => Promise<void>;
  addMistake: (mistake: Mistake) => void;
  resolveMistake: (id: number) => Promise<void>;
}

interface MistakeStats {
  total: number;
  bySeverity: Record<string, number>;
  byAgent: Record<string, number>;
  resolved: number;
  unresolved: number;
}

interface MistakeFilters {
  agent?: string;
  category?: string;
  severity?: string;
  resolved?: string;
}
```

- fetchMistakes: GET /api/mistakes with query params from filters, sets both mistakes and stats
- addMistake: prepend to list, increment stats
- resolveMistake: POST or PATCH (use fetch to call a resolve endpoint - add PATCH to api/mistakes route for resolve), update local state

### 2. Mistakes Page (src/app/mistakes/page.tsx)

"use client" page following dashboard/page.tsx pattern:

**Layout:**
- Header component at top
- Stats summary cards row (total, by severity breakdown, by agent breakdown)
- Filter bar (dropdowns for agent, category, severity, resolved status)
- Mistakes list/table
- "Add Mistake" button that opens a form/modal

**Stats Summary:**
- Total mistakes count
- Severity breakdown: 4 small cards showing count for low/medium/high/critical
- Color code: low=zinc, medium=yellow, high=orange, critical=red

**Filter Bar:**
- Agent dropdown: orchestrator, architect, backend, frontend, reviewer, tester
- Category dropdown: bug, style, architecture, performance, security
- Severity dropdown: low, medium, high, critical
- Resolved dropdown: all, unresolved, resolved
- Each filter triggers re-fetch

**Mistakes List:**
- Each row shows: severity badge, agent, category, truncated description, timestamp, resolved status
- Click to expand and show full description + lesson
- Resolve button on unresolved items
- Use existing dark theme: zinc-950 bg, zinc-800 borders, emerald accents

**Add Mistake Form:**
- Can be inline or modal (prefer inline expandable form at top)
- Fields: agent (select), category (select), severity (select), description (textarea), lesson (textarea), sessionId (optional text input)
- Submit calls POST /api/mistakes

**Severity badge colors:**
- low: zinc/gray
- medium: yellow
- high: orange
- critical: red

**Agent colors (for badges):**
- Use distinct but subtle colors from the zinc palette or muted colors

### 3. Navigation (src/components/header.tsx)

Add to navItems array:
```typescript
{ href: "/mistakes", label: "Mistakes" }
```

### 4. WebSocket Integration (src/hooks/use-websocket.ts)

Read the existing useWebSocket hook and add handlers for:
- "mistake:new" -> call useMistakesStore.getState().addMistake(data.mistake)
- "mistake:resolved" -> update the mistake in the store to resolved

## Acceptance Criteria
- Mistakes page loads at /mistakes with stats and filterable list
- All 4 filters work (agent, category, severity, resolved)
- Can add a new mistake via form
- Can resolve a mistake via button
- New mistakes appear in real-time via WebSocket
- Navigation link appears in header
- UI matches existing dark theme (zinc-950, zinc-800, emerald accents)
- All components use "use client"

## Execution Order
2

## Parallel Group
B
