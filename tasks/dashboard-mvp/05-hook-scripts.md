# Task: Claude Code Hook Scripts

## Objective
Create the .mjs hook scripts that Claude Code calls on session lifecycle events, and the install script that configures them.

## Assigned Agent
Backend

## Relevant Files
- hooks/on-session-start.mjs
- hooks/on-prompt-submit.mjs
- hooks/on-session-end.mjs
- scripts/install-hooks.ts

## Implementation Steps

1. Create hooks/on-session-start.mjs:
   - Read stdin to completion (collect chunks)
   - Parse JSON: { session_id, cwd, transcript_path }
   - POST to http://localhost:3000/api/hooks/session-start with JSON body
   - Use node:http (zero external deps)
   - Wrap in try/catch, always exit 0
   - Set timeout of 5 seconds

2. Create hooks/on-prompt-submit.mjs:
   - Read stdin JSON: { session_id, user_prompt, cwd }
   - POST to http://localhost:3000/api/hooks/prompt-submit
   - Same error handling pattern

3. Create hooks/on-session-end.mjs:
   - Read stdin JSON: { session_id, cwd }
   - POST to http://localhost:3000/api/hooks/session-end
   - Same error handling pattern

4. Create scripts/install-hooks.ts:
   - Read ~/.claude/settings.json (create if missing)
   - Merge hook configuration into the hooks key
   - Use absolute paths to the hook scripts
   - Write back to settings.json
   - Print confirmation message
   - Add npm script: "install-hooks": "tsx scripts/install-hooks.ts"

## Acceptance Criteria
- Hook scripts read stdin and POST correctly
- Scripts exit 0 even on network failure
- Scripts have no external dependencies (only node: builtins)
- install-hooks.ts correctly merges into settings.json without overwriting other settings
- Timeout of 5 seconds on HTTP requests

## Execution Order
3

## Parallel Group
C
