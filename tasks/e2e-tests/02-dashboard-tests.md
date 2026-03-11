# 02-dashboard-tests.md

objective:
Write E2E tests for the /dashboard page covering page load, session card rendering, navigation, and empty state.

assigned_agent:
frontend

relevant_files:
- e2e/dashboard.spec.ts (new)
- e2e/fixtures.ts (import custom test/expect)
- src/app/dashboard/page.tsx (reference)
- src/components/session-card.tsx (reference)
- src/components/header.tsx (reference)

implementation_steps:
- Create e2e/dashboard.spec.ts importing test and expect from ./fixtures
- Test: page loads and shows "Active Sessions" heading
- Test: header navigation links are present (Dashboard, Archive, Workflow, Mistakes)
- Test: empty state shows "No active sessions" message when no sessions exist
- Test: after seeding a session via fixture, the dashboard shows a session card with:
  - Project name visible
  - Session ID snippet visible
  - Directory path visible
  - Duration counter visible
  - Prompt count visible
- Test: clicking a session card navigates to /sessions/[id]
- Test: "Claude Sessions" logo link navigates to /dashboard
- Test: navigation to Archive page works via header link
- Use data-testid attributes only if needed, otherwise rely on text content and semantic selectors

acceptance_criteria:
- All tests pass with npx playwright test e2e/dashboard.spec.ts
- Tests properly seed data before assertions
- Navigation tests verify URL changes

execution_order:
2

parallel_group:
e2e-pages

depends_on:
01-e2e-infrastructure

notes:
The dashboard fetches active sessions via GET /api/sessions?status=active. The seed fixture creates an active session.
