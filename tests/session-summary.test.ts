import { describe, expect, it } from "vitest";
import { buildSessionDigestSummary, type Prompt } from "@/lib/utils";

function makePrompt(overrides: Partial<Prompt>): Prompt {
  return {
    id: overrides.id ?? 1,
    sessionId: overrides.sessionId ?? "session-1",
    text: overrides.text ?? "",
    timestamp: overrides.timestamp ?? "2026-03-11T10:00:00.000Z",
    response: overrides.response ?? null,
    externalId: overrides.externalId ?? null,
  };
}

describe("buildSessionDigestSummary", () => {
  it("returns null when there are no prompts", () => {
    expect(buildSessionDigestSummary([])).toBeNull();
  });

  it("builds a short digest from the first prompt and latest response", () => {
    const summary = buildSessionDigestSummary([
      makePrompt({
        text: "Please investigate why the archived session summary panel overflows and shorten the conversation summary so it is easier to scan.",
      }),
      makePrompt({
        id: 2,
        text: "What did you change?",
        response:
          "I updated the session summary card to derive a shorter digest from the conversation, added safer wrapping for long tokens, and kept the panel readable on smaller widths.",
      }),
    ]);

    expect(summary?.promptCount).toBe(2);
    expect(summary?.objective).toContain("archived session summary panel");
    expect(summary?.objective.endsWith("...")).toBe(true);
    expect(summary?.latestOutcome).toContain("shorter digest");
    expect(summary?.latestOutcome.endsWith("...")).toBe(true);
  });

  it("strips markdown noise and falls back when no response exists", () => {
    const summary = buildSessionDigestSummary([
      makePrompt({
        text: "## Fix summary panel\n- Prevent overflow for `superlongunbrokenvaluewithoutspaces`\n- Keep summaries compact",
      }),
    ]);

    expect(summary).toEqual({
      objective: "Fix summary panel Prevent overflow for superlongunbrokenvaluewithoutspaces Keep summaries compact",
      latestOutcome: "No assistant response captured yet.",
      promptCount: 1,
    });
  });
});
