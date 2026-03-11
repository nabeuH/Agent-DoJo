# Task: Frontend - Task Board Dashboard and Project Pages

## Objective
Restructure the planning experience so the dashboard becomes a sprint-style task board, the projects page becomes a scrolling index of all active projects, and each project gets its own detailed status page.

## Assigned Agent
Frontend

## Relevant Files
- src/app/dashboard/page.tsx
- src/app/projects/page.tsx
- src/app/projects/[slug]/page.tsx
- src/components/header.tsx
- src/lib/projects.ts
- e2e/dashboard.spec.ts
- e2e/projects.spec.ts

## Implementation Steps

1. Create a shared static dataset in `src/lib/projects.ts`:
   - Define several current projects
   - Define task board columns and seeded tasks across projects
   - Include per-project summary and backlog sections for detail pages

2. Replace `src/app/dashboard/page.tsx`:
   - Render a sprint-board style task board
   - Group seeded tasks into status columns
   - Keep the existing shell and dark-mode design language

3. Update `src/app/projects/page.tsx`:
   - Convert it into a vertically scrollable project index
   - Show summary cards for each project
   - Link each project card to `/projects/[slug]`

4. Add `src/app/projects/[slug]/page.tsx`:
   - Render a detailed project status page
   - Reuse the seeded project summary and backlog content

5. Update E2E coverage:
   - Check the new dashboard board content
   - Check the projects index content
   - Check navigation into a project detail page

## Acceptance Criteria
- `/dashboard` shows a sprint-style task board in the app's visual theme
- `/projects` shows multiple projects in a scrolling list
- `/projects/[slug]` shows a detailed planning page for a specific project
- The three views share consistent seeded data
- Focused Playwright coverage verifies the new routes and navigation

## Execution Order
1
