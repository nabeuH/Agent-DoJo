import { describe, expect, it } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { parseCodexRollout, threadToSessionId } from "@/lib/codex";

describe("Codex rollout parsing", () => {
  it("parses user prompts and assistant responses from a rollout", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "codex-rollout-"));
    const rolloutPath = path.join(tmpDir, "rollout.jsonl");

    fs.writeFileSync(
      rolloutPath,
      [
        JSON.stringify({
          timestamp: "2026-03-10T20:00:00.000Z",
          type: "session_meta",
          payload: {
            timestamp: "2026-03-10T20:00:00.000Z",
          },
        }),
        JSON.stringify({
          timestamp: "2026-03-10T20:00:01.000Z",
          type: "response_item",
          payload: {
            type: "message",
            role: "user",
            content: [{ type: "input_text", text: "First prompt" }],
          },
        }),
        JSON.stringify({
          timestamp: "2026-03-10T20:00:02.000Z",
          type: "response_item",
          payload: {
            type: "message",
            role: "assistant",
            content: [{ type: "output_text", text: "First response" }],
          },
        }),
        JSON.stringify({
          timestamp: "2026-03-10T20:00:03.000Z",
          type: "response_item",
          payload: {
            type: "message",
            role: "user",
            content: [{ type: "input_text", text: "Second prompt" }],
          },
        }),
        JSON.stringify({
          timestamp: "2026-03-10T20:00:04.000Z",
          type: "response_item",
          payload: {
            type: "message",
            role: "assistant",
            content: [{ type: "output_text", text: "Second response" }],
          },
        }),
      ].join("\n"),
      "utf8"
    );

    const parsed = parseCodexRollout(
      rolloutPath,
      "thread-1",
      "2026-03-10T20:00:00.000Z"
    );

    expect(parsed.startedAt).toBe("2026-03-10T20:00:00.000Z");
    expect(parsed.prompts).toHaveLength(2);
    expect(parsed.prompts[0]).toMatchObject({
      externalId: "thread-1:0",
      text: "First prompt",
      response: "First response",
    });
    expect(parsed.prompts[1]).toMatchObject({
      externalId: "thread-1:1",
      text: "Second prompt",
      response: "Second response",
    });

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("creates stable prefixed session ids for codex threads", () => {
    expect(threadToSessionId("abc-123")).toBe("codex:abc-123");
  });
});
