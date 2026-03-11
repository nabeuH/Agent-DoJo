## objective
Prevent Playwright-seeded `e2e-*` sessions from lingering on the dashboard after E2E runs.

## assigned_agent
backend

## relevant_files
- `e2e/fixtures.ts`
- `playwright.config.ts`

## implementation_steps
- Trace how E2E tests seed sessions through the real dashboard APIs.
- Add fixture-level cleanup that closes leaked `e2e-*` sessions before tests start.
- Track seeded session ids during each test and close them during teardown.
- Keep cleanup idempotent so explicit `endSession()` calls in tests still work.

## acceptance_criteria
- Running Playwright tests does not leave active `e2e-*` sessions on `/dashboard`.
- Existing archive/session-detail tests still work when they intentionally close sessions.
- Cleanup logic uses existing APIs and does not affect real Claude/Codex sessions.

## execution_order
1
