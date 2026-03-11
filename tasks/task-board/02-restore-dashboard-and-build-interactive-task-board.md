# Task: Frontend - Restore Dashboard and Move Interactive Task Board

## Objective
Bring back the original active-sessions dashboard, move the new task board to its own route, and make that board behave like a Trello-style sprint board with editable and draggable cards.

## Assigned Agent
Frontend

## Relevant Files
- src/app/dashboard/page.tsx
- src/app/task-board/page.tsx
- src/components/header.tsx
- src/lib/projects.ts
- e2e/dashboard.spec.ts
- e2e/task-board.spec.ts

## Implementation Steps

1. Restore `src/app/dashboard/page.tsx` to the active sessions experience
2. Add a `Task Board` navigation item in the shared header
3. Create `src/app/task-board/page.tsx` as a client page:
   - Seed backlog, in progress, on hold, testing, and done columns
   - Support adding cards
   - Support editing card title, project, details, and tags
   - Support drag-and-drop between columns
4. Keep `src/app/projects/page.tsx` and `src/app/projects/[slug]/page.tsx` as project-centric views
5. Update focused Playwright tests for the restored dashboard and new task board route

## Acceptance Criteria
- `/dashboard` again shows active agent sessions
- `/task-board` shows a dedicated Trello-style board
- Cards can be edited and moved across columns
- Header navigation exposes both Dashboard and Task Board
- Focused Playwright coverage passes for the updated routes

## Execution Order
2
