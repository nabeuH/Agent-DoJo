import { describe, expect, it } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { readLatestAssistantResponse, resolveClaudeResponse } from "@/lib/claude";

describe("Claude response parsing", () => {
  it("reads the latest assistant text response from a transcript", () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "claude-transcript-"));
    const transcriptPath = path.join(tempDir, "session.jsonl");

    fs.writeFileSync(
      transcriptPath,
      [
        JSON.stringify({
          type: "user",
          message: { role: "user", content: [{ type: "text", text: "hello" }] },
        }),
        JSON.stringify({
          type: "assistant",
          message: {
            role: "assistant",
            content: [
              { type: "thinking", thinking: "hidden" },
              { type: "text", text: "First response" },
            ],
          },
        }),
        JSON.stringify({
          type: "assistant",
          message: {
            role: "assistant",
            content: [{ type: "text", text: "Latest response" }],
          },
        }),
      ].join("\n"),
      "utf-8"
    );

    expect(readLatestAssistantResponse(transcriptPath)).toBe("Latest response");

    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("prefers direct response fields before transcript fallback", () => {
    expect(
      resolveClaudeResponse({
        session_id: "session-1",
        response: "Direct response",
      }).response
    ).toBe("Direct response");
  });

  it("falls back to transcript_path when direct response is missing", () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "claude-transcript-"));
    const transcriptPath = path.join(tempDir, "session.jsonl");

    fs.writeFileSync(
      transcriptPath,
      JSON.stringify({
        type: "assistant",
        message: {
          role: "assistant",
          content: [{ type: "text", text: "Recovered from transcript" }],
        },
      }),
      "utf-8"
    );

    expect(
      resolveClaudeResponse({
        session_id: "session-1",
        transcript_path: transcriptPath,
      }).response
    ).toBe("Recovered from transcript");

    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});
