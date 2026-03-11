## objective

Make the workflow page theme toggle feel unified by applying a page-level crossfade during theme changes, eliminating the visibly choppy stagger between gradient sections, cards, and text.

## assigned_agent

frontend

## relevant_files

- `src/components/theme-provider.tsx`
- `src/app/globals.css`
- `e2e/theme.spec.ts`

## implementation_steps

1. Confirm the workflow page theme-toggle issue visually.
2. Update the theme provider so animated theme toggles can wrap the class change in a temporary transition state.
3. Add a global crossfade animation that applies to the page during a theme change, while keeping initial hydration non-animated.
4. Re-run theme tests and visually inspect the workflow page again.

## acceptance_criteria

- The workflow page no longer appears to switch component colors at obviously different times.
- Theme changes feel like one coordinated fade across the page.
- Theme persistence still works.
- Initial load still avoids an unwanted theme animation.

## execution_order

1. frontend
2. reviewer
3. tester
