objective: Complete Playwright E2E test setup and MCP configuration
assigned_agent: backend + frontend
relevant_files:
  - package.json
  - playwright.config.ts
  - e2e/fixtures.ts (create)
  - e2e/dashboard.spec.ts (create)
  - e2e/archive.spec.ts (create)
  - e2e/session-detail.spec.ts (create)
  - e2e/workflow.spec.ts (create)
  - e2e/mistakes.spec.ts (create)
  - ~/.claude/settings.json (MCP config)

## What's Already Done
- @playwright/test installed in devDependencies
- Chromium browser installed via Playwright
- playwright.config.ts created (e2e/ dir, localhost:3000, webServer auto-start)
- e2e/ directory created (empty)
- Tester agent updated with Playwright MCP + Chrome DevTools MCP references
- Orchestrator agent updated with auto-cycle workflow
- Global CLAUDE.md updated with delegation rule + auto-cycle
- CLAUDE_RULES.md updated with delegation rule + auto-cycle rule
- Project CLAUDE.md updated with E2E section

## Remaining Implementation Steps

### 1. Add test:e2e script to package.json
- Add: "test:e2e": "playwright test"

### 2. Create e2e/fixtures.ts
- seedSession(opts?) — POST to /api/hooks/session-start, returns session id
- seedPrompt(sessionId, text) — POST to /api/hooks/prompt-submit
- seedMistake(sessionId, text) — POST to /api/mistakes
- endSession(sessionId) — POST to /api/hooks/session-end
- All helpers use fetch to localhost:3000

### 3. Create E2E test files
- e2e/dashboard.spec.ts — navigate to /dashboard, verify page loads, seed a session and verify card appears
- e2e/archive.spec.ts — seed + end a session, navigate to /archive, verify table row
- e2e/session-detail.spec.ts — seed session + prompt, navigate to /sessions/[id], verify prompt timeline
- e2e/workflow.spec.ts — navigate to /workflow, verify diagram renders
- e2e/mistakes.spec.ts — seed a mistake, navigate to /mistakes, verify it displays

### 4. Configure MCP servers for Tester agent
- Install/configure Playwright MCP server (@anthropic/playwright-mcp or equivalent)
- Install/configure Chrome DevTools MCP server
- Add MCP config to either ~/.claude/settings.json mcpServers section or project .mcp.json

### 5. Run and verify
- npm run test:e2e should pass all tests
- npm run test should still pass (existing unit tests unbroken)

acceptance_criteria:
  - test:e2e script exists in package.json
  - e2e/fixtures.ts provides seed helpers
  - All 5 E2E spec files exist and test basic page functionality
  - Playwright MCP and Chrome DevTools MCP configured for tester agent
  - Both test suites pass (vitest + playwright)
execution_order: 1
parallel_group: e2e-setup
depends_on: none
notes: |
  Auto-cycle is now configured. After implementation, orchestrator will
  automatically fire reviewer + tester. If either fails, it loops back
  through architect for fixes. No user prompting needed.
