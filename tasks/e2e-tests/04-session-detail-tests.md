# 04-session-detail-tests.md

objective:
Write E2E tests for the /sessions/[id] page covering session metadata display, prompt timeline, and not-found state.

assigned_agent:
frontend

relevant_files:
- e2e/session-detail.spec.ts (new)
- e2e/fixtures.ts (import custom test/expect)
- src/app/sessions/[id]/page.tsx (reference)
- src/components/prompt-timeline.tsx (reference)
- src/components/status-indicator.tsx (reference)

implementation_steps:
- Create e2e/session-detail.spec.ts importing test and expect from ./fixtures
- Test: navigating to a non-existent session shows "Session not found" message
- Test: "Back to dashboard" button on not-found page navigates to /dashboard
- Test: after seeding a session, the detail page shows:
  - Project name as heading
  - Status badge (active/closed)
  - Session ID metadata
  - Directory metadata
  - Duration metadata
  - Prompts count metadata
  - Started timestamp
- Test: "Back" button is present and functional
- Test: after seeding a session with prompts, the "Prompt Timeline" section shows prompt entries
- Test: for a closed session, "Ended" timestamp is visible

acceptance_criteria:
- All tests pass with npx playwright test e2e/session-detail.spec.ts
- Tests seed sessions and prompts before assertions
- Metadata values match seeded data

execution_order:
2

parallel_group:
e2e-pages

depends_on:
01-e2e-infrastructure

notes:
Session detail page fetches via GET /api/sessions/[id] which returns session with prompts array.
