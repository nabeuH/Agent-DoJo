# Codex Multi-Agent Setup

This project is configured for Codex experimental multi-agent workflows through [`.codex/config.toml`](/Users/nabeuhabetaslassa/Personal_Projects/Agents_Dashboard/.codex/config.toml).

## Roles

- `orchestrator`: coordinates agent selection and sequencing
- `architect`: reads task/docs context first and decomposes non-trivial work
- `backend`: owns API, DB, server, and ingestion work
- `frontend`: owns UI, stores, routes, and styling
- `reviewer`: performs read-only quality review
- `tester`: performs verification and test runs

## Why the helper scripts exist

Codex worktrees run in separate directories. This repo depends on:

- installed Node dependencies
- a `data/` directory for SQLite by default
- optional watcher shutdown with `DISABLE_CODEX_WATCHER=1`

Use these scripts from Codex app local-environment setup/actions or manually from a worktree:

- `.codex/scripts/setup-worktree.sh`
- `.codex/scripts/run-dev.sh`
- `.codex/scripts/run-tests.sh`
- `.codex/scripts/run-e2e.sh`

## Recommended Codex app setup

Setup script:

```sh
.codex/scripts/setup-worktree.sh
```

Suggested actions:

```sh
.codex/scripts/run-dev.sh
.codex/scripts/run-tests.sh
.codex/scripts/run-e2e.sh
```
