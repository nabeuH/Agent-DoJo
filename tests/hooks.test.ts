import { describe, it, expect } from "vitest";
import { execSync } from "child_process";
import path from "path";
import fs from "fs";
import os from "os";

const HOOKS_DIR = path.join(__dirname, "..", "hooks");

describe("Hook scripts", () => {
  it("on-session-start.mjs should exit 0 even when server is unreachable", () => {
    const input = JSON.stringify({
      session_id: "test-hook-1",
      cwd: "/tmp/test",
      transcript_path: "/tmp/transcript",
    });

    // The hook should exit 0 even though the server is not running
    const result = execSync(
      `echo '${input}' | node ${path.join(HOOKS_DIR, "on-session-start.mjs")}`,
      { timeout: 10000, encoding: "utf-8", stdio: ["pipe", "pipe", "pipe"] }
    );

    // If we get here without an exception, exit code was 0
    expect(true).toBe(true);
  });

  it("on-prompt-submit.mjs should exit 0 even when server is unreachable", () => {
    // Claude Code sends 'prompt' (not 'user_prompt') in UserPromptSubmit hook
    const input = JSON.stringify({
      session_id: "test-hook-1",
      prompt: "test prompt",
      cwd: "/tmp/test",
    });

    execSync(
      `echo '${input}' | node ${path.join(HOOKS_DIR, "on-prompt-submit.mjs")}`,
      { timeout: 10000, encoding: "utf-8", stdio: ["pipe", "pipe", "pipe"] }
    );

    expect(true).toBe(true);
  });

  it("on-session-end.mjs should exit 0 even when server is unreachable", () => {
    const input = JSON.stringify({
      session_id: "test-hook-1",
      cwd: "/tmp/test",
    });

    execSync(
      `echo '${input}' | node ${path.join(HOOKS_DIR, "on-session-end.mjs")}`,
      { timeout: 10000, encoding: "utf-8", stdio: ["pipe", "pipe", "pipe"] }
    );

    expect(true).toBe(true);
  });

  it("on-prompt-response.mjs should exit 0 even when server is unreachable", () => {
    const input = JSON.stringify({
      session_id: "test-hook-1",
      response: "assistant response",
      transcript_path: "/tmp/transcript",
    });

    execSync(
      `echo '${input}' | node ${path.join(HOOKS_DIR, "on-prompt-response.mjs")}`,
      { timeout: 10000, encoding: "utf-8", stdio: ["pipe", "pipe", "pipe"] }
    );

    expect(true).toBe(true);
  });

  it("install-hooks should register the Claude Stop hook", () => {
    const tempHome = fs.mkdtempSync(path.join(os.tmpdir(), "dashboard-hooks-"));

    execSync(`HOME='${tempHome}' npx tsx scripts/install-hooks.ts`, {
      cwd: path.join(__dirname, ".."),
      timeout: 15000,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });

    const settingsPath = path.join(tempHome, ".claude", "settings.json");
    const settings = JSON.parse(fs.readFileSync(settingsPath, "utf-8")) as {
      hooks?: Record<string, Array<{ hooks: Array<{ command: string }> }>>;
    };

    expect(settings.hooks?.Stop?.[0]?.hooks?.[0]?.command).toContain(
      "on-prompt-response.mjs"
    );

    fs.rmSync(tempHome, { recursive: true, force: true });
  });
});
