# 03-archive-tests.md

objective:
Write E2E tests for the /archive page covering page load, session table rendering, search/filter, and empty state.

assigned_agent:
frontend

relevant_files:
- e2e/archive.spec.ts (new)
- e2e/fixtures.ts (import custom test/expect)
- src/app/archive/page.tsx (reference)
- src/components/session-table.tsx (reference)
- src/components/search-filter.tsx (reference)

implementation_steps:
- Create e2e/archive.spec.ts importing test and expect from ./fixtures
- Test: page loads and shows "Archive" heading
- Test: empty state shows "No archived sessions" message when no closed sessions exist
- Test: after seeding a session and ending it via fixtures, the archive page shows:
  - A table with columns: Project, Session ID, Directory, Started, Ended, Duration, Prompts
  - The seeded session row is visible with correct project name
- Test: clicking a table row navigates to /sessions/[id]
- Test: search filter filters sessions by project name
- Test: search filter filters sessions by session ID
- Test: search with no results shows empty state
- Test: column sorting works (click "Project" header to sort)

acceptance_criteria:
- All tests pass with npx playwright test e2e/archive.spec.ts
- Tests seed closed sessions before assertions
- Search and sort tests verify visible content changes

execution_order:
2

parallel_group:
e2e-pages

depends_on:
01-e2e-infrastructure

notes:
Archive page fetches closed sessions. Must seed a session then end it to make it appear in archive.
