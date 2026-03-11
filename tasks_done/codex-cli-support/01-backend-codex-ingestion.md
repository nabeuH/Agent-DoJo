objective:
Add backend support for Codex CLI sessions by ingesting Codex's local state and rollout files, normalizing them into the dashboard session model, and distinguishing CLI source/type.

assigned_agent:
backend

relevant_files:
- docs/architecture.md
- server.ts
- src/lib/db.ts
- src/lib/utils.ts
- src/lib/ws.ts
- src/app/api/sessions/route.ts
- src/app/api/sessions/[id]/route.ts
- tests/db.test.ts

implementation_steps:
- Extend the session and prompt data model to record CLI source/type so Claude and Codex sessions can be distinguished consistently.
- Add backend ingestion logic for Codex CLI by polling `~/.codex/state_5.sqlite` and reading Codex rollout JSONL files under `~/.codex/sessions/...`.
- Normalize Codex threads into dashboard sessions and prompts/responses without requiring Codex-native hooks.
- Use Codex log/process information to mark sessions active while the CLI process is alive and closed when it exits.
- Broadcast Codex session start, prompt, response, and end events through the existing WebSocket path.
- Keep existing Claude hook APIs working unchanged.
- Update architecture documentation for the new Codex ingestion path.
- Add focused tests for schema/data normalization where practical.

acceptance_criteria:
- Opening a Codex CLI session causes a session to appear in the dashboard data model.
- Codex prompts and assistant responses are available through the existing session detail API shape.
- Sessions clearly distinguish whether they come from Claude Code or Codex CLI.
- Existing Claude hook ingestion continues to work.
- Backend tests pass.

execution_order:
1

parallel_group:
codex-support

depends_on:
none

notes:
Prefer a small polling watcher integrated into the custom server over introducing new external services or dependencies.
