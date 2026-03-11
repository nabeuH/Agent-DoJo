objective:
Verify and adjust frontend response rendering only if the backend fix exposes a remaining UI issue.

assigned_agent:
frontend

relevant_files:
- src/stores/sessions.ts
- src/hooks/use-websocket.ts
- src/components/prompt-timeline.tsx
- src/app/sessions/[id]/page.tsx

implementation_steps:
- Confirm the existing timeline/store path displays Claude responses after the backend fix.
- Make only minimal UI/store changes if a frontend bug remains.

acceptance_criteria:
- Claude responses appear in the prompt timeline for active and fetched sessions.
- No unnecessary frontend changes are introduced if the bug is fully backend-side.

execution_order:
2

parallel_group:
claude-response-fix

depends_on:
01-backend-claude-response-pipeline

notes:
Skip changes entirely if the backend fix resolves the issue without UI modifications.
