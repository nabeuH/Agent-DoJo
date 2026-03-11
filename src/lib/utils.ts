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
}

export interface Prompt {
  id: number;
  sessionId: string;
  text: string;
  timestamp: string;
  response?: string | null;
  externalId?: string | null;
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
