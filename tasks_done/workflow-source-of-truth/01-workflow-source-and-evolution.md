## objective
Update the workflow page to reflect the shared `~/Agents` source of truth, including both the development workflow and the agent evolution workflow, plus the shared global and agent definition files.

## assigned_agent
frontend

## relevant_files
- `src/app/workflow/page.tsx`
- `src/components/config-viewer.tsx`
- `src/components/workflow-diagram.tsx`

## implementation_steps
- Replace hardcoded workflow config content with real file content from `~/Agents`.
- Add an agent evolution workflow section that explains lessons distillation and sync to Claude/Codex/Gemini targets.
- Show the shared `AGENTS.md` and each shared agent markdown file on the workflow page.
- Preserve the existing workflow page structure and visual quality.

## acceptance_criteria
- `/workflow` shows both development workflow and agent evolution workflow.
- `/workflow` displays the shared `~/Agents/AGENTS.md` and all shared agent `.md` files.
- The page reads the actual shared source files instead of stale hardcoded copies.

## execution_order
1
