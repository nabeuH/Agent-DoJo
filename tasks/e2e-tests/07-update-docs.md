# 07-update-docs.md

objective:
Update the project-level CLAUDE.md to document the E2E test setup, commands, and directory structure.

assigned_agent:
backend

relevant_files:
- CLAUDE.md (project root)

implementation_steps:
- Add a new section "## E2E Tests" to CLAUDE.md after the "## Commands" section
- Document:
  - E2E tests use Playwright with Chromium
  - Test files live in e2e/ directory
  - Config is in playwright.config.ts
  - Commands: npm run test:e2e (all), npx playwright test e2e/dashboard.spec.ts (single file)
  - The dev server auto-starts when running tests (configured in playwright.config.ts webServer)
  - Shared fixtures in e2e/fixtures.ts provide data seeding helpers
- Update the Commands section to include test:e2e

acceptance_criteria:
- CLAUDE.md documents E2E test setup clearly
- Commands section includes test:e2e
- Information is accurate and matches actual setup

execution_order:
3

parallel_group:
e2e-docs

depends_on:
02-dashboard-tests
03-archive-tests
04-session-detail-tests
05-workflow-tests
06-mistakes-tests

notes:
Run this after all test files are written so documentation is accurate.
