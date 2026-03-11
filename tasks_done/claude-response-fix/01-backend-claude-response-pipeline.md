objective:
Fix the Claude terminal prompt-response pipeline so assistant responses are reliably captured, stored, and available to the UI.

assigned_agent:
backend

relevant_files:
- src/lib/db.ts
- src/app/api/hooks/prompt-response/route.ts
- hooks/on-prompt-response.mjs
- scripts/install-hooks.ts
- tests/hooks.test.ts

implementation_steps:
- Verify the actual Claude Stop hook payload shape and make the hook script resilient to the real field names used for assistant output.
- Ensure the response API can associate a Claude response with the correct prompt when no prompt_id is provided.
- Update the installer so the response hook registration is not missing from fresh installs.
- Add or update focused tests for the response hook and matching logic.

acceptance_criteria:
- Claude Stop hook requests reach `/api/hooks/prompt-response` with a usable response body.
- The backend stores the response against the expected prompt.
- Fresh hook installation includes the response hook registration.
- Tests cover the bug path.

execution_order:
1

parallel_group:
claude-response-fix

depends_on:
none

notes:
Keep the fix narrowly scoped to Claude response ingestion.
