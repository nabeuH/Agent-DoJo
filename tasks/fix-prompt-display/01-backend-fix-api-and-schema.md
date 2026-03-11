# Task: Backend - Fix API & Schema Issues

## Objective
Fix the backend issues causing prompts to not display correctly and add response logging support.

## Assigned Agent
Backend

## Relevant Files
- src/lib/db.ts
- src/app/api/sessions/[id]/route.ts
- src/app/api/hooks/prompt-submit/route.ts
- hooks/on-prompt-submit.mjs

## Issues to Fix

### 1. Next.js 14 params issue in session detail API
In `src/app/api/sessions/[id]/route.ts`, the `params` object in Next.js 14+ App Router is a Promise and must be awaited. The current code accesses `params.id` synchronously which may fail silently.

**Fix**: Await the params object before accessing `.id`.

### 2. Add `response` column to prompts table
The prompts table needs a `response` column to store the AI response for each prompt.

**Fix in `src/lib/db.ts`**:
- Add `ALTER TABLE prompts ADD COLUMN response TEXT` migration (wrapped in try/catch for idempotency)
- Add `updatePromptResponse(promptId: number, response: string)` function
- Update the `Prompt` interface to include `response?: string | null`

### 3. Add response logging API endpoint
Create a new API route at `src/app/api/hooks/prompt-response/route.ts` that:
- Accepts POST with `{ session_id, prompt_id, response }`
- Calls `updatePromptResponse` in the DB
- Broadcasts a `session:prompt-response` WebSocket message

### 4. Add response hook script
Create `hooks/on-prompt-response.mjs` following the same pattern as `on-prompt-submit.mjs` that POSTs to `/api/hooks/prompt-response`.

## Implementation Steps
1. Fix the params await in `src/app/api/sessions/[id]/route.ts`
2. Add `response` column migration and `updatePromptResponse` function to `src/lib/db.ts`
3. Create `src/app/api/hooks/prompt-response/route.ts`
4. Create `hooks/on-prompt-response.mjs`

## Acceptance Criteria
- Session detail API returns session with prompts array correctly
- Prompts table has a response column
- Response logging endpoint works and broadcasts via WebSocket
- Hook script exists for prompt response logging

## Execution Order
1

## Parallel Group
A
