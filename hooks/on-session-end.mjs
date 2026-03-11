#!/usr/bin/env node

// Claude Code hook: SessionEnd
// Reads session data from stdin and POSTs to the dashboard API.
// Uses only node: builtins (zero external dependencies).
// Always exits 0 to never block Claude Code.

import http from "node:http";
import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

async function main() {
  let input = "";
  for await (const chunk of process.stdin) {
    input += chunk;
  }

  const data = JSON.parse(input);

  const payload = JSON.stringify({
    session_id: data.session_id,
    cwd: data.cwd,
  });

  return new Promise((resolve) => {
    const req = http.request(
      {
        hostname: "localhost",
        port: 3000,
        path: "/api/hooks/session-end",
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

main()
  .then(() => {
    // Fire-and-forget: trigger lesson distillation after session ends
    try {
      const distillScript = join(homedir(), "Agents", "scripts", "distill_lessons.py");
      const child = spawn("python3", [distillScript], {
        detached: true,
        stdio: "ignore",
      });
      child.unref();
    } catch {
      // Ignore errors — must never block session end
    }
  })
  .catch(() => {})
  .finally(() => process.exit(0));
