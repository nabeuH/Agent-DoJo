#!/usr/bin/env node

// Claude Code Stop hook: forwards the raw payload to the dashboard API.
// Uses only node: builtins (zero external dependencies).
// Always exits 0 to never block Claude Code.

import http from "node:http";

async function main() {
  let input = "";
  for await (const chunk of process.stdin) {
    input += chunk;
  }

  const data = JSON.parse(input);

  // Keep the payload broad: Claude's Stop hook shape has changed over time,
  // and the API can derive the response from direct fields or the transcript.
  const payload = JSON.stringify({
    session_id: data.session_id,
    prompt_id: data.prompt_id,
    response: data.response ?? data.assistant_response ?? data.output ?? null,
    transcript_path: data.transcript_path,
    message: data.message,
  });

  return new Promise((resolve) => {
    const req = http.request(
      {
        hostname: "localhost",
        port: 3000,
        path: "/api/hooks/prompt-response",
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
