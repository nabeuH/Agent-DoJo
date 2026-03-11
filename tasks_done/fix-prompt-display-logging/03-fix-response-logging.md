# Task: Fix Response Logging Pipeline

## Objective
Ensure the response logging pipeline works end-to-end: hook script captures response, API stores it, WebSocket broadcasts it, UI displays it.

## Assigned Agent
backend + frontend

## Relevant Files
- src/lib/db.ts
- src/app/api/hooks/prompt-response/route.ts
- hooks/on-prompt-response.mjs
- src/stores/sessions.ts
- src/components/prompt-timeline.tsx

## Root Cause Analysis
The response logging infrastructure is partially implemented:
- DB: schema migration for `response` column exists, `updatePromptResponse` function exists.
- API: `/api/hooks/prompt-response` endpoint exists and works.
- Hook: `on-prompt-response.mjs` exists and sends data.
- Store: `updatePromptResponse` action exists.
- WS: `session:prompt-response` message type is handled.
- UI: prompt-timeline already renders `prompt.response` when present.

The main issue is that `addPrompt` does not return the `response` field in its return value, meaning newly added prompts broadcast via WebSocket lack the response field entirely (not even null). This is a minor data shape issue.

Additionally, the store's `updatePromptResponse` updates prompts in the session, but if the session detail page fetched prompts from the API (which includes the response column), responses should display. The store action needs to work with the merged prompt list.

## Implementation Steps
1. Fix `addPrompt` in db.ts to return the full row (including response: null) by selecting the inserted row from the DB.
2. Verify the prompt-response API endpoint properly stores and broadcasts responses.
3. Verify the session detail merge logic preserves responses during live updates.

## Acceptance Criteria
- Responses are stored in the database when the prompt-response hook fires.
- Responses appear in the prompt timeline UI after they are logged.
- Live WebSocket updates show responses as they arrive.

## Execution Order
2

## Parallel Group
B
