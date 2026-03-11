## objective
Fix archive table regressions caused by CLI badge text changing the accessible name of project cells.

## assigned_agent
frontend

## relevant_files
- `src/components/status-indicator.tsx`
- `src/components/session-table.tsx`

## implementation_steps
- Make the CLI badge optionally decorative for contexts where it should not affect accessible naming.
- Apply that decorative mode in the archive session table next to the project name.
- Re-run archive-focused E2E coverage.

## acceptance_criteria
- Archive table cells remain discoverable by exact project name.
- CLI type badge still renders visually in the archive table.
- Archive Playwright tests pass.

## execution_order
1
