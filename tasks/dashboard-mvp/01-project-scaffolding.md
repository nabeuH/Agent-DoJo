# Task: Project Scaffolding

## Objective
Initialize the Next.js project with all dependencies, configuration files, and directory structure.

## Assigned Agent
Backend

## Relevant Files
- package.json
- tsconfig.json
- next.config.mjs
- tailwind.config.ts
- postcss.config.mjs
- src/app/layout.tsx
- src/app/page.tsx
- .gitignore
- server.ts (placeholder)

## Implementation Steps

1. Initialize Next.js project with TypeScript and App Router:
   - Run `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"` or manually create package.json with all deps
2. Install dependencies:
   - Production: `better-sqlite3 ws zustand`
   - Dev: `@types/better-sqlite3 @types/ws tsx`
   - shadcn/ui: initialize with `npx shadcn@latest init` then add components: `card table badge button input`
3. Create directory structure:
   - src/app/dashboard/
   - src/app/sessions/[id]/
   - src/app/archive/
   - src/app/api/sessions/
   - src/app/api/sessions/[id]/
   - src/app/api/hooks/session-start/
   - src/app/api/hooks/prompt-submit/
   - src/app/api/hooks/session-end/
   - src/components/
   - src/lib/
   - src/stores/
   - src/hooks/
   - hooks/
   - scripts/
   - data/
4. Configure tailwind for dark mode (class strategy)
5. Set up root layout with dark mode, Inter/Geist font
6. Create root page.tsx that redirects to /dashboard
7. Add `data/` to .gitignore
8. Create server.ts placeholder (just a comment for now)

## Acceptance Criteria
- `npm run dev` starts without errors
- All directories exist
- Root page redirects to /dashboard
- Tailwind dark mode works
- shadcn/ui components are available

## Execution Order
1

## Parallel Group
A
