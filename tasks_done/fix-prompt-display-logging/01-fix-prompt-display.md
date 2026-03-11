# Task: Fix Prompts Not Displaying on Session Detail Page

## Objective
Fix the session detail page so that prompts display correctly both on initial load and during live updates via WebSocket.

## Assigned Agent
backend + frontend

## Relevant Files
- src/app/sessions/[id]/page.tsx
- src/stores/sessions.ts
- src/lib/db.ts

## Root Cause Analysis
1. The `addPrompt` function in db.ts does not return the `response` field, causing a shape mismatch with the Prompt type.
2. The merge effect in session detail page can overwrite API-fetched prompts with incomplete store data during live updates. When `updateSessionPrompt` runs in the store, it builds the prompts array from `s.prompts || []`, but store sessions loaded via `fetchSessions` don't have a `prompts` field. This means when a new prompt arrives via WebSocket, only the new prompt is in the store, and the merge effect replaces the full API-fetched list with just the new prompt.

## Implementation Steps
1. Fix `addPrompt` in db.ts to return the full prompt row including the `response` column.
2. Fix the merge effect in session detail page to properly combine API-fetched prompts with live WebSocket prompts instead of overwriting.

## Acceptance Criteria
- Clicking an active session card shows all historical prompts from the database.
- New prompts arriving via WebSocket appear in real-time without losing historical prompts.
- The prompt timeline displays both prompt text and response (when available).

## Execution Order
1

## Parallel Group
A
