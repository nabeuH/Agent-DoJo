#!/usr/bin/env node

// Claude Code hook: UserPromptSubmit
// Reads prompt data from stdin and POSTs to the dashboard API.
// Uses only node: builtins (zero external dependencies).
// Always exits 0 to never block Claude Code.

import http from "node:http";

async function main() {
  let input = "";
  for await (const chunk of process.stdin) {
    input += chunk;
  }

  const data = JSON.parse(input);

  // Claude Code UserPromptSubmit hook provides: session_id, prompt, cwd
  const payload = JSON.stringify({
    session_id: data.session_id,
    user_prompt: data.prompt,
    cwd: data.cwd,
  });

  return new Promise((resolve) => {
    const req = http.request(
      {
        hostname: "localhost",
        port: 3000,
        path: "/api/hooks/prompt-submit",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
        },
        timeout: 5000,
      },
      (res) => {
        res.resume();
        resolve();
      }
    );

    req.on("error", () => resolve());
    req.on("timeout", () => {
      req.destroy();
      resolve();
    });

    req.write(payload);
    req.end();
  });
}

main().catch(() => {}).finally(() => process.exit(0));
