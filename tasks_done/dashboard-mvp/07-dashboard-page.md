# Task: Dashboard Page and Session Card

## Objective
Build the main dashboard page showing a grid of active sessions, and the SessionCard component.

## Assigned Agent
Frontend

## Relevant Files
- src/app/dashboard/page.tsx
- src/components/session-card.tsx
- src/components/header.tsx
- src/components/status-indicator.tsx

## Implementation Steps

1. Create src/components/header.tsx:
   - Navigation bar with app title "Claude Sessions"
   - Nav links: Dashboard, Archive
   - Dark styling (zinc-900 background, zinc-100 text)
   - Use Next.js Link component

2. Create src/components/status-indicator.tsx:
   - Green pulsing dot for active sessions
   - Gray dot for closed sessions
   - CSS animation for pulse effect

3. Create src/components/session-card.tsx:
   - Props: session: Session
   - Display: projectName, session ID (truncated), cwd, time running (live timer), prompt count, last prompt preview, status indicator
   - Wrapped in Next.js Link to /sessions/[id]
   - Use shadcn Card component
   - Dark card styling: zinc-900 bg, zinc-800 border, hover effect
   - Live duration counter using useEffect interval (update every second for active sessions)

4. Create src/app/dashboard/page.tsx:
   - "use client" directive
   - Use Zustand store to get sessions
   - Use WebSocket hook for real-time updates
   - Fetch active sessions on mount
   - Render Header + grid of SessionCards
   - Show empty state if no active sessions
   - Responsive grid: 1 col mobile, 2 col md, 3 col lg
   - Filter to show only active sessions

## Acceptance Criteria
- Dashboard shows grid of active session cards
- Cards show all required info
- Live timer updates every second
- New sessions appear in real-time
- Clicking card navigates to detail page
- Empty state displayed when no sessions

## Execution Order
5

## Parallel Group
E
