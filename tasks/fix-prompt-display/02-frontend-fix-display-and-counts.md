# Task: Frontend - Fix Prompt Display & Counts, Add Response UI

## Objective
Fix the frontend issues with prompt display and counts, and add response display to the prompt timeline.

## Assigned Agent
Frontend

## Relevant Files
- src/lib/utils.ts
- src/stores/sessions.ts
- src/hooks/use-websocket.ts
- src/components/prompt-timeline.tsx
- src/app/sessions/[id]/page.tsx

## Issues to Fix

### 1. Update Prompt type to include response
In `src/lib/utils.ts`, add `response?: string | null` to the `Prompt` interface.

### 2. Add WsMessage type for prompt-response
In `src/lib/utils.ts`, add a new WsMessage variant: `{ type: "session:prompt-response"; sessionId: string; promptId: number; response: string }`.

### 3. Add store action for prompt response updates
In `src/stores/sessions.ts`, add `updatePromptResponse(sessionId: string, promptId: number, response: string)` action that finds the prompt in the session's prompts array and sets its response field.

### 4. Handle prompt-response WebSocket message
In `src/hooks/use-websocket.ts`, add a case for `session:prompt-response` that calls the new store action.

### 5. Update PromptTimeline to show responses
In `src/components/prompt-timeline.tsx`, render `prompt.response` below the prompt text when available. Style it distinctly (e.g., different background or label) to differentiate from the user prompt.

### 6. Fix session detail page merge effect
In `src/app/sessions/[id]/page.tsx`, the merge effect (lines 48-61) should be more robust. The `storeSession` prompts should be merged with API prompts, not replace them. Also ensure the dependency array is correct to avoid stale closures.

## Implementation Steps
1. Update `Prompt` interface and `WsMessage` type in `src/lib/utils.ts`
2. Add `updatePromptResponse` action to `src/stores/sessions.ts`
3. Add WebSocket handler for `session:prompt-response` in `src/hooks/use-websocket.ts`
4. Update `src/components/prompt-timeline.tsx` to display responses
5. Review and fix the merge effect in `src/app/sessions/[id]/page.tsx`

## Acceptance Criteria
- Prompts display correctly when clicking on active sessions
- Prompt count updates accurately on session cards
- Responses are displayed in the prompt timeline when available
- WebSocket updates for responses are handled correctly

## Execution Order
2

## Parallel Group
A
