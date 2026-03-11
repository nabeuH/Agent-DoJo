# Task: Frontend - Project Board Page

## Objective
Create a dedicated projects page that tracks the current work for the Agents Dashboard project using a card-based board inspired by handwritten planner layouts.

## Assigned Agent
Frontend

## Relevant Files
- src/app/projects/page.tsx
- src/components/header.tsx
- e2e/projects.spec.ts

## Implementation Steps

1. Create `src/app/projects/page.tsx`:
   - Render the shared `Header`
   - Add a top summary section for the Agents Dashboard project
   - Render a responsive grid of backlog cards with categories such as tasks, bugs, and ideas
   - Seed the page with static content relevant to improving the dashboard UI
   - Use a visual treatment that nods to the provided reference image while staying consistent with the app's dark-mode shell

2. Update `src/components/header.tsx`:
   - Add a navigation item for the new Projects page
   - Keep active-link behavior consistent with the rest of the header

3. Add `e2e/projects.spec.ts`:
   - Verify the page loads from the new route
   - Verify key seeded project content is visible
   - Verify header navigation reaches the page

## Acceptance Criteria
- `/projects` renders a project planning board for the Agents Dashboard
- The board includes task, bug, and idea cards with realistic seeded items
- The page is reachable from the shared header navigation
- A focused Playwright spec covers the new route and seeded content

## Execution Order
1
