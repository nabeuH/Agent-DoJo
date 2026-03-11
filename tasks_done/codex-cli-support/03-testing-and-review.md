objective:
Review and verify the Codex CLI integration end to end.

assigned_agent:
tester

relevant_files:
- tasks/codex-cli-support/01-backend-codex-ingestion.md
- tasks/codex-cli-support/02-frontend-cli-type-display.md
- tests/db.test.ts
- tests/hooks.test.ts

implementation_steps:
- Run the relevant unit and integration tests.
- Verify the new Codex ingestion path does not break existing Claude behavior.
- Validate that session source/type and prompt/response behavior satisfy the acceptance criteria.

acceptance_criteria:
- Reviewer returns APPROVED.
- Tester returns PASS.
- Relevant tests pass.

execution_order:
3

parallel_group:
codex-validation

depends_on:
02-frontend-cli-type-display

notes:
If review or test issues are found, feed them back into focused backend/frontend fixes and repeat.
