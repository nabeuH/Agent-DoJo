# Task: API Routes

## Objective
Implement all Next.js API route handlers for hooks and session queries.

## Assigned Agent
Backend

## Relevant Files
- src/app/api/hooks/session-start/route.ts
- src/app/api/hooks/prompt-submit/route.ts
- src/app/api/hooks/session-end/route.ts
- src/app/api/sessions/route.ts
- src/app/api/sessions/[id]/route.ts
- src/lib/db.ts (import)
- src/lib/ws.ts (import)

## Implementation Steps

1. POST /api/hooks/session-start/route.ts:
   - Parse JSON body: { session_id, cwd, transcript_path }
   - Derive projectName from cwd using path.basename
   - Call db.createSession(session_id, cwd, projectName, new Date().toISOString())
   - Call broadcast({ type: "session:start", session })
   - Return 200 JSON response

2. POST /api/hooks/prompt-submit/route.ts:
   - Parse JSON body: { session_id, user_prompt, cwd }
   - Call db.addPrompt(session_id, user_prompt, new Date().toISOString())
   - Call broadcast({ type: "session:prompt", sessionId: session_id, prompt })
   - Return 200 JSON response

3. POST /api/hooks/session-end/route.ts:
   - Parse JSON body: { session_id, cwd }
   - Call db.endSession(session_id, new Date().toISOString())
   - Call broadcast({ type: "session:end", sessionId: session_id })
   - Return 200 JSON response

4. GET /api/sessions/route.ts:
   - Read query param `status` (optional, "active" | "closed")
   - Call db.getAllSessions(status)
   - Return JSON array

5. GET /api/sessions/[id]/route.ts:
   - Call db.getSession(id)
   - Return 404 if not found
   - Return session with prompts array

## Acceptance Criteria
- All hook endpoints accept POST and return 200
- All query endpoints return correct data
- WebSocket broadcast fires on every hook call
- Invalid requests return appropriate error codes

## Execution Order
3

## Parallel Group
C
