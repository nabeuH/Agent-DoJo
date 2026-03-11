# Task: Testing

## Objective
Write and run tests for database layer, API routes, and hook scripts.

## Assigned Agent
Tester

## Relevant Files
- tests/db.test.ts
- tests/api.test.ts
- tests/hooks.test.ts
- package.json (test script)

## Implementation Steps

1. Add vitest as dev dependency and configure:
   - Add `"test": "vitest run"` script
   - Create vitest.config.ts if needed

2. Create tests/db.test.ts:
   - Test createSession — verify row inserted
   - Test addPrompt — verify prompt linked to session
   - Test endSession — verify status changes to closed and endTime set
   - Test getSession — verify returns session with prompts
   - Test getAllSessions — verify filtering by status
   - Use in-memory or temp SQLite DB

3. Create tests/api.test.ts:
   - Test POST /api/hooks/session-start — verify 200 and session created
   - Test POST /api/hooks/prompt-submit — verify 200 and prompt added
   - Test POST /api/hooks/session-end — verify 200 and session closed
   - Test GET /api/sessions — verify returns array
   - Test GET /api/sessions/[id] — verify returns session with prompts

4. Create tests/hooks.test.ts:
   - Test that hook scripts read stdin correctly
   - Test that they exit 0 even on connection failure

## Acceptance Criteria
- All database operations tested
- All API endpoints tested
- Hook scripts tested for error handling
- All tests pass

## Execution Order
6

## Parallel Group
F
