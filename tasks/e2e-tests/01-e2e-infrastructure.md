# 01-e2e-infrastructure.md

objective:
Add test:e2e script to package.json and create shared E2E test fixtures for seeding test data via the API.

assigned_agent:
backend

relevant_files:
- package.json
- e2e/fixtures.ts (new)
- playwright.config.ts (read-only reference)
- src/app/api/hooks/session-start/route.ts (reference for API contract)
- src/app/api/hooks/prompt-submit/route.ts (reference for API contract)
- src/app/api/hooks/session-end/route.ts (reference for API contract)
- src/app/api/mistakes/route.ts (reference for API contract)

implementation_steps:
- Add "test:e2e": "npx playwright test" to the scripts section of package.json
- Create e2e/fixtures.ts with a shared Playwright test fixture that:
  - Exports a custom `test` extending Playwright's base test with a `seedSession` fixture
  - The `seedSession` fixture should POST to /api/hooks/session-start with a unique session_id and cwd
  - Add a `seedPrompt` fixture that POSTs to /api/hooks/prompt-submit with sessionId and prompt text
  - Add a `seedMistake` fixture that POSTs to /api/mistakes with agent, category, severity, description, lesson
  - Add a `endSession` fixture that POSTs to /api/hooks/session-end with session_id
  - All fixtures should use the baseURL from Playwright config (request.post with relative paths)
  - Export `expect` re-exported from @playwright/test

acceptance_criteria:
- npm run test:e2e runs Playwright tests from the e2e/ directory
- Fixtures can create sessions, prompts, and mistakes via the API
- Fixtures are importable from other test files

execution_order:
1

parallel_group:
e2e-infra

depends_on:
none

notes:
This must complete before the page-specific test files since they import the fixtures.
