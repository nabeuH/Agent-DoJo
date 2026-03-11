# Task: Frontend - Visual Redesign

## Objective
Redesign the website visually without changing functionality, using a clearer hierarchy, stronger typography, and more intentional layouts inspired by the provided references while preserving the product's green accent.

## Assigned Agent
Frontend

## Relevant Files
- src/app/layout.tsx
- src/app/globals.css
- src/components/header.tsx
- src/app/dashboard/page.tsx
- src/components/session-card.tsx
- src/app/sessions/[id]/page.tsx
- src/components/prompt-timeline.tsx
- src/app/archive/page.tsx
- src/components/session-table.tsx

## Implementation Steps

1. Update the shared visual foundation:
   - Introduce stronger typography and background treatment
   - Refresh the header and navigation hierarchy
   - Add reusable visual utility classes when needed

2. Redesign the dashboard:
   - Add a clear hero section and contextual product framing
   - Make active-session information easier to scan
   - Keep all existing session-loading functionality

3. Redesign session detail and archive surfaces:
   - Improve metadata layout and visual grouping
   - Improve prompt readability and response separation
   - Improve archive table framing and empty/loading states

4. Verify that existing behaviors still work:
   - Dashboard session loading
   - Session detail navigation
   - Archive listing
   - Existing task board and projects routes remain intact

## Acceptance Criteria
- Functionality remains unchanged
- The redesign uses the app's green-accent theme
- Layouts and typography are more intentional and easier to understand
- Focused Playwright coverage passes on the redesigned routes

## Execution Order
1
