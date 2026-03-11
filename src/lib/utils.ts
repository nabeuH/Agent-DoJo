import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Session {
  id: string;
  cwd: string;
  projectName: string;
  startTime: string;
  endTime?: string | null;
  status: "active" | "closed";
  cliType: "claude" | "codex";
  promptCount?: number;
  prompts?: Prompt[];
  lastPrompt?: string;
  latestResponse?: string | null;
  lessonCount?: number;
  transcriptPath?: string | null;
  logPath?: string | null;
  lastPromptAt?: string | null;
  lastResponseAt?: string | null;
  lastActivityTime?: string;
  stale?: boolean;
  awaitingResponse?: boolean;
  healthState?: "active-progress" | "awaiting-response" | "stale" | "closed";
  alertLevel?: "none" | "warning" | "critical";
}

export interface Prompt {
  id: number;
  sessionId: string;
  text: string;
  timestamp: string;
  response?: string | null;
  externalId?: string | null;
}

export interface SessionDigestSummary {
  objective: string;
  latestOutcome: string;
  promptCount: number;
}

export interface Lesson {
  id: number;
  sessionId: string | null;
  agent: string;
  category: string;
  description: string;
  lesson: string;
  severity: string;
  timestamp: string;
  resolved: number;
  applied: number;
  prompt: string | null;
  response: string | null;
}

/** @deprecated Use Lesson instead */
export type Mistake = Lesson;

export type WsMessage =
  | { type: "session:start"; session: Session }
  | { type: "session:prompt"; sessionId: string; prompt: Prompt; promptCount: number }
  | { type: "session:prompt-response"; sessionId: string; promptId: number; response: string }
  | { type: "session:end"; sessionId: string }
  | { type: "lesson:new"; lesson: Lesson }
  | { type: "lesson:deleted"; lessonId: number };

export interface TaskBoardCard {
  id: string;
  title: string;
  status: "backlog" | "in-progress" | "on-hold" | "testing" | "done";
  priority: "Low" | "Medium" | "High";
  projectSlug: string;
  projectName: string;
  description: string;
  tags: string[];
  sortOrder?: number;
}

export interface SavedView {
  id: string;
  name: string;
  scope: string;
  filters: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export function formatDuration(startTime: string, endTime?: string | null): string {
  const start = new Date(startTime).getTime();
  const end = endTime ? new Date(endTime).getTime() : Date.now();
  const diff = Math.max(0, end - start);

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function stripMarkdownNoise(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_{1,2}([^_]+)_{1,2}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateSummary(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }

  const clipped = text.slice(0, maxLength);
  const lastSpace = clipped.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? clipped.slice(0, lastSpace) : clipped).trimEnd()}...`;
}

function summarizeSnippet(text: string, maxLength: number): string {
  const cleaned = stripMarkdownNoise(text);
  if (!cleaned) {
    return "";
  }

  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const firstSentence = sentences.find((sentence) => sentence.length >= 24) ?? sentences[0] ?? cleaned;
  return truncateSummary(firstSentence, maxLength);
}

export function buildSessionDigestSummary(prompts?: Prompt[] | null): SessionDigestSummary | null {
  if (!prompts || prompts.length === 0) {
    return null;
  }

  const firstPrompt = prompts.find((prompt) => prompt.text.trim().length > 0);
  const latestResponse = [...prompts]
    .reverse()
    .find((prompt) => typeof prompt.response === "string" && prompt.response.trim().length > 0)?.response;

  const objectiveSource = firstPrompt?.text
    ? summarizeSnippet(firstPrompt.text, 120)
    : "";
  const outcomeSource = latestResponse
    ? summarizeSnippet(latestResponse, 160)
    : "";

  return {
    objective:
      prompts.length === 1
        ? objectiveSource || "Single prompt captured."
        : objectiveSource || "Conversation captured across multiple prompts.",
    latestOutcome: outcomeSource || "No assistant response captured yet.",
    promptCount: prompts.length,
  };
}
