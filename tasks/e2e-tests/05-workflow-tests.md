# 05-workflow-tests.md

objective:
Write E2E tests for the /workflow page covering page load, workflow diagram rendering, and config viewer.

assigned_agent:
frontend

relevant_files:
- e2e/workflow.spec.ts (new)
- e2e/fixtures.ts (import custom test/expect)
- src/app/workflow/page.tsx (reference)
- src/components/workflow-diagram.tsx (reference)
- src/components/config-viewer.tsx (reference)

implementation_steps:
- Create e2e/workflow.spec.ts importing test and expect from ./fixtures
- Test: page loads and shows "Workflow" heading
- Test: page shows subtitle "Agent orchestration pipeline and configuration"
- Test: WorkflowDiagram component renders (check for workflow-related content like agent names)
- Test: ConfigViewer component renders (check for configuration-related content)
- Test: header navigation shows Workflow as active link
- Test: page is accessible from header navigation

acceptance_criteria:
- All tests pass with npx playwright test e2e/workflow.spec.ts
- No data seeding needed (workflow page is static/config-based)
- Tests verify presence of key UI elements

execution_order:
2

parallel_group:
e2e-pages

depends_on:
01-e2e-infrastructure

notes:
Workflow page uses WorkflowDiagram and ConfigViewer components. These are static/read-only - no API seeding needed.
