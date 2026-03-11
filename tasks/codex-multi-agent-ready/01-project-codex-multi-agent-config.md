## Objective

Make this repository natively usable with Codex experimental multi-agent workflows, with agent roles that match the repo's documented workflow and safe defaults for parallel work.

## Assigned Agent

architect

## Relevant Files

- .codex/config.toml
- .codex/agents/*.toml
- .codex/instructions/*.md
- .codex/scripts/*.sh
- AGENTS.md
- docs/architecture.md

## Implementation Steps

1. Add a project-scoped `.codex/config.toml` that enables the experimental multi-agent feature and defines the repo's agent roles.
2. Create role-specific config layers for orchestrator, architect, backend, frontend, reviewer, and tester.
3. Add concise role instruction files so Codex can map the repo's workflow into native child-agent behavior.
4. Add worktree helper scripts for dependency setup, dev server, unit tests, and E2E tests.
5. Document where the native Codex config lives and the repo-specific worktree caveats.
6. Validate the config with the local Codex CLI.

## Acceptance Criteria

- The repo contains a project-level `.codex/config.toml` with `multi_agent = true`.
- Native Codex agent roles exist for orchestrator, architect, backend, frontend, reviewer, and tester.
- Role configs reflect the intended safety boundaries:
  - architect/reviewer are read-only
  - backend/frontend are workspace-write
  - tester can run verification commands
- The repo contains reusable helper scripts for worktree setup and common actions.
- Documentation explains how these Codex roles map to the existing `AGENTS.md` workflow and the SQLite/worktree caveats.
- `codex` accepts the project config without a parsing error.

## Execution Order

1. Config and role files
2. Helper scripts
3. Documentation
4. Validation
