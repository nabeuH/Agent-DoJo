# Task: Session Detail Page and Prompt Timeline

## Objective
Build the session detail page showing metadata and a live prompt timeline.

## Assigned Agent
Frontend

## Relevant Files
- src/app/sessions/[id]/page.tsx
- src/components/prompt-timeline.tsx

## Implementation Steps

1. Create src/components/prompt-timeline.tsx:
   - Props: prompts: Prompt[]
   - Vertical timeline layout
   - Each prompt shows: timestamp (formatted), prompt text
   - Visual timeline line connecting entries
   - Most recent prompt at top
   - Subtle animation for new prompts appearing
   - Dark styling consistent with design system

2. Create src/app/sessions/[id]/page.tsx:
   - "use client" directive
   - Fetch session data from /api/sessions/[id] on mount
   - Use WebSocket hook for live prompt updates
   - Display session metadata: ID, project name, cwd, start time, status, duration, prompt count
   - Render PromptTimeline with session prompts
   - Back button to dashboard
   - Handle 404 (session not found)
   - Live updates: new prompts append to timeline in real-time

## Acceptance Criteria
- Session metadata displayed correctly
- Prompt timeline shows all prompts with timestamps
- New prompts appear in real-time via WebSocket
- Back navigation works
- 404 handled gracefully

## Execution Order
5

## Parallel Group
E
