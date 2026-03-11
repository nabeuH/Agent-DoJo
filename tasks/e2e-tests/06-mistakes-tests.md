# 06-mistakes-tests.md

objective:
Write E2E tests for the /mistakes page covering page load, mistake listing, form submission, filtering, and expand/collapse.

assigned_agent:
frontend

relevant_files:
- e2e/mistakes.spec.ts (new)
- e2e/fixtures.ts (import custom test/expect)
- src/app/mistakes/page.tsx (reference)

implementation_steps:
- Create e2e/mistakes.spec.ts importing test and expect from ./fixtures
- Test: page loads and shows "Agent Mistakes & Learning" heading
- Test: page shows subtitle "Track mistakes and lessons learned across agents"
- Test: empty state shows "No mistakes logged" when no mistakes exist
- Test: "Log Mistake" button is visible and opens the form when clicked
- Test: form has fields for Agent, Category, Severity, Description, Lesson Learned, Session ID
- Test: "Cancel" button closes the form
- Test: submitting a mistake via the form adds it to the list
  - Fill in description and lesson, submit, verify it appears in the list
- Test: after seeding mistakes via fixture, the page shows:
  - Stats summary cards (Total, Unresolved, severity counts)
  - Mistake entries with severity badge, agent name, category, description
- Test: clicking a mistake entry expands it to show full description and lesson
- Test: clicking again collapses it
- Test: filter dropdowns work (filter by agent, category, severity)
- Test: "Mark as Resolved" button appears on unresolved expanded mistakes

acceptance_criteria:
- All tests pass with npx playwright test e2e/mistakes.spec.ts
- Form submission test creates a real mistake via the UI
- Filter tests verify visible entries change
- Expand/collapse tests verify content visibility

execution_order:
2

parallel_group:
e2e-pages

depends_on:
01-e2e-infrastructure

notes:
Mistakes page has rich interactivity: form, filters, expand/collapse, resolve action. The stats summary only shows after fetchMistakes returns data.
