# Task: Archive Page

## Objective
Build the archive page showing closed sessions in a searchable, sortable table.

## Assigned Agent
Frontend

## Relevant Files
- src/app/archive/page.tsx
- src/components/session-table.tsx
- src/components/search-filter.tsx

## Implementation Steps

1. Create src/components/search-filter.tsx:
   - Props: onSearch(query: string), placeholder?: string
   - Input field with search icon
   - Debounced search (300ms)
   - Dark styled input (zinc-800 bg, zinc-700 border)

2. Create src/components/session-table.tsx:
   - Props: sessions: Session[]
   - Table columns: Project, Session ID, Directory, Started, Ended, Duration, Prompts
   - Sortable by clicking column headers (client-side sort)
   - Rows clickable — navigate to /sessions/[id]
   - Use shadcn Table component
   - Dark table styling

3. Create src/app/archive/page.tsx:
   - "use client" directive
   - Fetch closed sessions from /api/sessions?status=closed
   - Render Header + SearchFilter + SessionTable
   - Client-side filtering by search query (match project name, session ID, cwd)
   - Empty state when no closed sessions

## Acceptance Criteria
- Archive shows closed sessions in a table
- Search filters sessions by project name, ID, or directory
- Columns are sortable
- Clicking row navigates to session detail
- Empty state displayed when no closed sessions

## Execution Order
5

## Parallel Group
E
