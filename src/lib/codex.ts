import Database from "better-sqlite3";
import fs from "fs";
import os from "os";
import path from "path";
import { broadcast } from "@/lib/ws";
import { getPromptCount, pruneExternalPrompts, syncPrompt, syncSession } from "@/lib/db";

interface CodexThreadRow {
  id: string;
  rollout_path: string;
  created_at: number;
  updated_at: number;
  cwd: string;
}

interface CodexPromptRecord {
  externalId: string;
  text: string;
  timestamp: string;
  response: string | null;
}

interface ParsedCodexThread {
  startedAt: string;
  prompts: CodexPromptRecord[];
}

const CODEX_HOME = path.join(os.homedir(), ".codex");
const CODEX_STATE_DB_PATH = path.join(CODEX_HOME, "state_5.sqlite");
const CODEX_LOGS_DB_PATH = path.join(CODEX_HOME, "logs_1.sqlite");
const WATCH_INTERVAL_MS = 2000;

const globalAny = globalThis as unknown as {
  __codexWatcherStarted?: boolean;
  __codexWatcherTimer?: NodeJS.Timeout;
  __codexWatcherRunning?: boolean;
  __codexWatcherPrimed?: boolean;
  __codexRolloutCache?: Map<string, { size: number; mtimeMs: number; parsed: ParsedCodexThread }>;
};

function toIsoFromSeconds(epochSeconds: number): string {
  return new Date(epochSeconds * 1000).toISOString();
}

function extractTextFromContent(content: Array<{ type?: string; text?: string }>): string {
  return content
    .filter((item) => item.type === "input_text" || item.type === "output_text")
    .map((item) => item.text?.trim() ?? "")
    .filter(Boolean)
    .join("\n\n")
    .trim();
}

function normalizeUserPromptText(text: string): string {
  let normalized = text.trim();

  const environmentMarker = "</environment_context>";
  const instructionsMarker = "</INSTRUCTIONS>";

  if (normalized.includes(environmentMarker)) {
    normalized = normalized.slice(
      normalized.lastIndexOf(environmentMarker) + environmentMarker.length
    ).trim();
  } else if (normalized.includes(instructionsMarker)) {
    normalized = normalized.slice(
      normalized.lastIndexOf(instructionsMarker) + instructionsMarker.length
    ).trim();
  }

  return normalized;
}

function processUuidToPid(processUuid: string | undefined): number | null {
  if (!processUuid) return null;
  const match = processUuid.match(/^pid:(\d+):/);
  return match ? Number(match[1]) : null;
}

function isPidAlive(pid: number | null): boolean {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export function threadToSessionId(threadId: string): string {
  return `codex:${threadId}`;
}

export function parseCodexRollout(
  rolloutPath: string,
  threadId: string,
  fallbackStartTime: string
): ParsedCodexThread {
  if (!fs.existsSync(rolloutPath)) {
    return { startedAt: fallbackStartTime, prompts: [] };
  }

  const stat = fs.statSync(rolloutPath);
  const cache = (globalAny.__codexRolloutCache ??= new Map());
  const cached = cache.get(rolloutPath);
  if (cached && cached.size === stat.size && cached.mtimeMs === stat.mtimeMs) {
    return cached.parsed;
  }

  const lines = fs.readFileSync(rolloutPath, "utf8").split("\n").filter(Boolean);
  const prompts: CodexPromptRecord[] = [];
  let startedAt = fallbackStartTime;
  let currentPrompt: CodexPromptRecord | null = null;

  for (const line of lines) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(line);
    } catch {
      continue;
    }

    const record = parsed as {
      timestamp?: string;
      type?: string;
      payload?: {
        timestamp?: string;
        type?: string;
        role?: string;
        content?: Array<{ type?: string; text?: string }>;
      };
    };

    if (record.type === "session_meta" && record.payload?.timestamp) {
      startedAt = record.payload.timestamp;
      continue;
    }

    if (record.type !== "response_item" || record.payload?.type !== "message") {
      continue;
    }

    const role = record.payload.role;
    const text = extractTextFromContent(record.payload.content ?? []);
    if (!text) {
      continue;
    }

    if (role === "user") {
      const normalizedText = normalizeUserPromptText(text);
      if (!normalizedText || normalizedText.startsWith("<turn_aborted>")) {
        currentPrompt = null;
        continue;
      }

      currentPrompt = {
        externalId: `${threadId}:${prompts.length}`,
        text: normalizedText,
        timestamp: record.timestamp ?? startedAt,
        response: null,
      };
      prompts.push(currentPrompt);
      continue;
    }

    if (role === "assistant" && currentPrompt) {
      currentPrompt.response = currentPrompt.response
        ? `${currentPrompt.response}\n\n${text}`
        : text;
    }
  }

  const parsed = { startedAt, prompts };
  cache.set(rolloutPath, {
    size: stat.size,
    mtimeMs: stat.mtimeMs,
    parsed,
  });

  return parsed;
}

function getCodexThreads(): CodexThreadRow[] {
  if (!fs.existsSync(CODEX_STATE_DB_PATH)) {
    return [];
  }

  const db = new Database(CODEX_STATE_DB_PATH, { readonly: true });
  try {
    return db.prepare(
      `SELECT id, rollout_path, created_at, updated_at, cwd
       FROM threads
       WHERE source = 'cli'
       ORDER BY updated_at DESC`
    ).all() as CodexThreadRow[];
  } finally {
    db.close();
  }
}

function getLatestProcessByThread(): Map<string, string> {
  if (!fs.existsSync(CODEX_LOGS_DB_PATH)) {
    return new Map();
  }

  const db = new Database(CODEX_LOGS_DB_PATH, { readonly: true });
  try {
    const rows = db.prepare(
      `SELECT l.thread_id as threadId, l.process_uuid as processUuid
       FROM logs l
       INNER JOIN (
         SELECT thread_id, MAX(id) AS latestId
         FROM logs
         WHERE thread_id IS NOT NULL
         GROUP BY thread_id
       ) latest
       ON latest.latestId = l.id`
    ).all() as Array<{ threadId: string; processUuid: string | null }>;

    return new Map(
      rows
        .filter((row) => row.processUuid)
        .map((row) => [row.threadId, row.processUuid as string])
    );
  } finally {
    db.close();
  }
}

async function syncCodexSessions(broadcastChanges: boolean) {
  const threads = getCodexThreads();
  const processByThread = getLatestProcessByThread();

  for (const thread of threads) {
    const sessionId = threadToSessionId(thread.id);
    const parsed = parseCodexRollout(
      thread.rollout_path,
      thread.id,
      toIsoFromSeconds(thread.created_at)
    );
    const active = isPidAlive(processUuidToPid(processByThread.get(thread.id)));

    const sessionResult = syncSession({
      id: sessionId,
      cwd: thread.cwd,
      projectName: path.basename(thread.cwd),
      startTime: parsed.startedAt,
      endTime: active ? null : toIsoFromSeconds(thread.updated_at),
      status: active ? "active" : "closed",
      cliType: "codex",
      logPath: thread.rollout_path,
      lastPromptAt: parsed.prompts.at(-1)?.timestamp ?? null,
      lastResponseAt:
        [...parsed.prompts]
          .reverse()
          .find((prompt) => prompt.response)?.timestamp ?? null,
    });

    pruneExternalPrompts(
      sessionId,
      parsed.prompts.map((prompt) => prompt.externalId)
    );

    if (broadcastChanges && sessionResult.created) {
      broadcast({ type: "session:start", session: sessionResult.session });
    } else if (
      broadcastChanges &&
      sessionResult.statusChanged &&
      sessionResult.session.status === "closed"
    ) {
      broadcast({ type: "session:end", sessionId });
    }

    for (const prompt of parsed.prompts) {
      const promptResult = syncPrompt({
        sessionId,
        externalId: prompt.externalId,
        text: prompt.text,
        timestamp: prompt.timestamp,
        response: prompt.response,
      });

      if (broadcastChanges && promptResult.created) {
        broadcast({
          type: "session:prompt",
          sessionId,
          prompt: promptResult.prompt,
          promptCount: getPromptCount(sessionId),
        });
      }

      if (broadcastChanges && promptResult.responseUpdated && promptResult.prompt.response) {
        broadcast({
          type: "session:prompt-response",
          sessionId,
          promptId: promptResult.prompt.id,
          response: promptResult.prompt.response,
        });
      }
    }
  }
}

export function initCodexWatcher() {
  if (globalAny.__codexWatcherStarted) {
    return;
  }

  globalAny.__codexWatcherStarted = true;

  const runSync = async () => {
    if (globalAny.__codexWatcherRunning) {
      return;
    }

    globalAny.__codexWatcherRunning = true;
    try {
      await syncCodexSessions(Boolean(globalAny.__codexWatcherPrimed));
      globalAny.__codexWatcherPrimed = true;
    } catch (error) {
      console.error("[Codex] watcher sync failed:", error);
    } finally {
      globalAny.__codexWatcherRunning = false;
    }
  };

  void runSync();
  globalAny.__codexWatcherTimer = setInterval(() => {
    void runSync();
  }, WATCH_INTERVAL_MS);
}

export type { ParsedCodexThread };
