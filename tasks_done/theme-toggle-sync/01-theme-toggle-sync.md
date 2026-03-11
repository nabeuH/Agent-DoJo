## objective

Make light/dark theme toggles fade in unison across the UI instead of switching instantly or at mixed per-component speeds.

## assigned_agent

frontend

## relevant_files

- `src/components/theme-provider.tsx`
- `src/app/globals.css`
- `src/components/theme-toggle.tsx`
- `e2e/theme.spec.ts`

## implementation_steps

1. Inspect how the current theme toggle applies and persists the `dark` class.
2. Replace the current “disable all transitions” toggle behavior with a temporary root class that enforces a shared transition contract during theme changes.
3. Scope the synchronized transition so it runs only for real toggles, not on initial hydration/theme initialization.
4. Verify the behavior with the existing theme E2E coverage.

## acceptance_criteria

- Toggling theme animates color changes instead of snapping instantly.
- Components transition with the same timing during a theme change.
- Initial page load does not animate the first applied theme.
- Existing theme persistence behavior still works.

## execution_order

1. frontend
2. reviewer
3. tester
