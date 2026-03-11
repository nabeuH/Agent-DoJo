# Task: Fix Prompt Count Not Accurately Updating

## Objective
Ensure prompt count on session cards updates accurately in real-time.

## Assigned Agent
backend + frontend

## Relevant Files
- src/stores/sessions.ts
- src/hooks/use-websocket.ts
- src/components/session-card.tsx
- src/app/api/hooks/prompt-submit/route.ts
- src/lib/db.ts

## Root Cause Analysis
1. The `updateSessionPrompt` store action increments `promptCount` by 1 each time. This is correct for live updates but can lead to inaccuracy if the store sessions are re-fetched (the DB count resets but the store has accumulated increments).
2. The prompt-submit API broadcast includes the prompt object but not the updated total count. The store relies on client-side increment which can drift.
3. The broadcast from prompt-submit should include the accurate prompt count from the database.

## Implementation Steps
1. Update the prompt-submit API route to include the accurate `promptCount` from the DB in the broadcast message.
2. Update the WebSocket message type to include `promptCount` in `session:prompt` messages.
3. Update the Zustand store's `updateSessionPrompt` to use the server-provided count instead of client-side increment.

## Acceptance Criteria
- Prompt count on session cards matches the actual number of prompts in the database.
- Count updates immediately when a new prompt arrives via WebSocket.
- Count remains accurate after page navigation and re-fetches.

## Execution Order
1

## Parallel Group
A
