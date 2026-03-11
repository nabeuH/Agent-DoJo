objective:
Update the frontend to display CLI source/type for sessions and preserve prompt/response rendering for Codex-backed sessions.

assigned_agent:
frontend

relevant_files:
- src/lib/utils.ts
- src/stores/sessions.ts
- src/hooks/use-websocket.ts
- src/components/session-card.tsx
- src/components/status-indicator.tsx
- src/components/prompt-timeline.tsx
- src/app/dashboard/page.tsx
- src/app/sessions/[id]/page.tsx
- src/app/archive/page.tsx

implementation_steps:
- Extend shared frontend session types to include the CLI source/type metadata added by the backend.
- Surface the CLI type in dashboard cards, archive rows, and session detail metadata using existing visual patterns.
- Ensure prompt/response timelines render correctly for Codex sessions using the normalized backend payload.
- Keep WebSocket-driven live updates working for both Claude and Codex sessions.

acceptance_criteria:
- The UI visibly identifies Claude vs Codex sessions.
- Codex session detail pages show prompts and responses using the same timeline UI.
- Existing Claude session UI remains intact.

execution_order:
2

parallel_group:
codex-support

depends_on:
01-backend-codex-ingestion

notes:
Reuse existing components and avoid introducing a separate Codex-specific page.
