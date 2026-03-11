# Task: Workflow Visualization Page

## Objective
Create a /workflow page that visualizes the agent workflow pipeline and displays configuration files.

## Assigned Agent
Frontend

## Relevant Files
- src/app/workflow/page.tsx (new)
- src/components/workflow-diagram.tsx (new)
- src/components/config-viewer.tsx (new)
- src/components/header.tsx (modify - add nav link)

## Implementation Steps

### 1. Create WorkflowDiagram component (src/components/workflow-diagram.tsx)
- Visual flow diagram using CSS/HTML only (no external libraries)
- Stages: User Request -> Orchestrator -> Architect -> Implementation Agents (Backend/Frontend in parallel) -> Reviewer -> Tester -> Orchestrator Finalizes
- Each agent node shows: name, responsibilities (from CLAUDE.md)
- Color coding by agent type:
  - Orchestrator: emerald
  - Architect: blue
  - Backend: amber
  - Frontend: purple
  - Reviewer: cyan
  - Tester: orange
- Connecting lines/arrows between stages
- Responsive: vertical on mobile, horizontal on desktop

### 2. Create ConfigViewer component (src/components/config-viewer.tsx)
- Expandable/collapsible sections
- Shows file path as header
- Monospace font for content
- Smooth expand/collapse animation
- Dark themed code block styling

### 3. Create Workflow page (src/app/workflow/page.tsx)
- "use client" directive
- Import Header component
- Page layout matching existing pages (max-w-7xl, px-6, py-8)
- Title: "Workflow" with subtitle
- WorkflowDiagram component
- ConfigViewer sections for CLAUDE.md and any agent .md files
- Config content hardcoded as string constants (no server-side file reading needed)

### 4. Update Header navigation
- Add { href: "/workflow", label: "Workflow" } to navItems array

## Acceptance Criteria
- Page renders at /workflow
- Workflow diagram shows all agent stages with connections
- Config files display in expandable sections
- Navigation link appears in header
- Dark theme matches existing pages
- Responsive layout works on mobile and desktop
- No external diagramming libraries used

## Execution Order
1

## Parallel Group
A
