import { test as base, expect, type APIRequestContext } from "@playwright/test";
import { randomUUID } from "crypto";

/**
 * Shared E2E test fixtures for seeding data via the dashboard API.
 *
 * Usage:
 *   import { test, expect } from "./fixtures";
 *
 *   test("example", async ({ page, seedSession }) => {
 *     const session = await seedSession();
 *     await page.goto("/dashboard");
 *     ...
 *   });
 */

interface SeededSession {
  id: string;
  cwd: string;
  projectName: string;
}

interface SeededPrompt {
  id: number;
  sessionId: string;
  text: string;
  timestamp: string;
}

interface SeededLesson {
  id: number;
  agent: string;
  category: string;
  severity: string;
  description: string;
  lesson: string;
}

/** @deprecated Use SeededLesson */
type SeededMistake = SeededLesson;

type SeedSessionOptions = {
  id?: string;
  cwd?: string;
};

type SeedPromptOptions = {
  sessionId: string;
  text?: string;
};

type SeedLessonOptions = {
  agent?: string;
  category?: string;
  severity?: string;
  description?: string;
  lesson?: string;
  sessionId?: string;
};

/** @deprecated Use SeedLessonOptions */
type SeedMistakeOptions = SeedLessonOptions;

type EndSessionOptions = {
  sessionId: string;
};

interface SessionSummary {
  id: string;
  status: "active" | "closed";
  startTime: string;
}

async function closeSessionById(request: APIRequestContext, sessionId: string) {
  const res = await request.post("/api/hooks/session-end", {
    data: { session_id: sessionId },
  });
  expect(res.ok()).toBeTruthy();

  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const sessionsRes = await request.get("/api/sessions?status=closed");
    expect(sessionsRes.ok()).toBeTruthy();

    const sessions = (await sessionsRes.json()) as SessionSummary[];
    if (sessions.some((session) => session.id === sessionId)) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  throw new Error(`Timed out waiting for session ${sessionId} to appear in closed sessions`);
}

async function closeLeakedE2ESessions(
  request: APIRequestContext,
  staleAfterMs = 60_000
) {
  const res = await request.get("/api/sessions?status=active");
  expect(res.ok()).toBeTruthy();

  const sessions = (await res.json()) as SessionSummary[];
  const staleBefore = Date.now() - staleAfterMs;
  const leakedIds = sessions
    .filter(
      (session) =>
        session.id.startsWith("e2e-") &&
        new Date(session.startTime).getTime() < staleBefore
    )
    .map((session) => session.id);

  for (const sessionId of leakedIds) {
    await closeSessionById(request, sessionId);
  }
}

export const test = base.extend<{
  _seededSessionIds: Set<string>;
  seedSession: (opts?: SeedSessionOptions) => Promise<SeededSession>;
  seedPrompt: (opts: SeedPromptOptions) => Promise<SeededPrompt>;
  seedLesson: (opts?: SeedLessonOptions) => Promise<SeededLesson>;
  /** @deprecated Use seedLesson */
  seedMistake: (opts?: SeedMistakeOptions) => Promise<SeededMistake>;
  endSession: (opts: EndSessionOptions) => Promise<void>;
}>({
  _seededSessionIds: [async ({ request }, use) => {
    await closeLeakedE2ESessions(request);

    const seededSessionIds = new Set<string>();
    await use(seededSessionIds);

    for (const sessionId of Array.from(seededSessionIds)) {
      await closeSessionById(request, sessionId);
    }
  }, { auto: true }],

  seedSession: async ({ request, _seededSessionIds }, use) => {
    await use(async (opts?: SeedSessionOptions) => {
      const sessionId = opts?.id ?? `e2e-${randomUUID()}`;
      const cwd = opts?.cwd ?? `/tmp/e2e-test-project-${sessionId.slice(0, 8)}`;

      const res = await request.post("/api/hooks/session-start", {
        data: { session_id: sessionId, cwd },
      });
      expect(res.ok()).toBeTruthy();

      const body = await res.json();
      _seededSessionIds.add(sessionId);
      return body.session as SeededSession;
    });
  },

  seedPrompt: async ({ request }, use) => {
    await use(async (opts: SeedPromptOptions) => {
      const text = opts.text ?? "Test prompt from E2E";

      const res = await request.post("/api/hooks/prompt-submit", {
        data: { session_id: opts.sessionId, user_prompt: text },
      });
      expect(res.ok()).toBeTruthy();

      const body = await res.json();
      return body.prompt as SeededPrompt;
    });
  },

  seedLesson: async ({ request }, use) => {
    await use(async (opts?: SeedLessonOptions) => {
      const data = {
        agent: opts?.agent ?? "backend",
        category: opts?.category ?? "bug",
        severity: opts?.severity ?? "medium",
        description: opts?.description ?? "E2E test lesson description",
        lesson: opts?.lesson ?? "E2E test lesson learned",
        sessionId: opts?.sessionId ?? undefined,
      };

      const res = await request.post("/api/lessons", { data });
      expect(res.ok()).toBeTruthy();

      const body = await res.json();
      return body.lesson as SeededLesson;
    });
  },

  seedMistake: async ({ request }, use) => {
    await use(async (opts?: SeedMistakeOptions) => {
      const data = {
        agent: opts?.agent ?? "backend",
        category: opts?.category ?? "bug",
        severity: opts?.severity ?? "medium",
        description: opts?.description ?? "E2E test mistake description",
        lesson: opts?.lesson ?? "E2E test lesson learned",
        sessionId: opts?.sessionId ?? undefined,
      };

      const res = await request.post("/api/lessons", { data });
      expect(res.ok()).toBeTruthy();

      const body = await res.json();
      return body.lesson as SeededMistake;
    });
  },

  endSession: async ({ request, _seededSessionIds }, use) => {
    await use(async (opts: EndSessionOptions) => {
      await closeSessionById(request, opts.sessionId);
      _seededSessionIds.delete(opts.sessionId);
    });
  },
});

export { expect };
