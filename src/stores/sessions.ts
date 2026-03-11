import { create } from "zustand";
import type { Prompt, Session } from "@/lib/utils";

const UNREAD_STORAGE_KEY = "agents-dashboard-unread-map";

type ConnectionState = "connecting" | "connected" | "reconnecting" | "disconnected";

export interface SessionFilters {
  status?: string;
  cliType?: "claude" | "codex" | "";
  hasLessons?: boolean;
  staleOnly?: boolean;
  awaitingResponseOnly?: boolean;
  search?: string;
  sortBy?: "latestActivity" | "projectName" | "promptCount" | "duration";
}

interface SessionsState {
  sessions: Session[];
  loading: boolean;
  connectionState: ConnectionState;
  lastSyncAt: string | null;
  unreadBySession: Record<string, string>;
  fetchSessions: (filters?: SessionFilters) => Promise<void>;
  addSession: (session: Session) => void;
  updateSessionPrompt: (sessionId: string, prompt: Prompt, promptCount: number) => void;
  updatePromptResponse: (sessionId: string, promptId: number, response: string) => void;
  closeSession: (sessionId: string) => void;
  setConnectionState: (state: ConnectionState) => void;
  markSessionRead: (sessionId: string) => void;
}

function loadUnreadMap() {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(UNREAD_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function persistUnreadMap(unreadBySession: Record<string, string>) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(UNREAD_STORAGE_KEY, JSON.stringify(unreadBySession));
}

function buildSessionsUrl(filters?: SessionFilters) {
  const params = new URLSearchParams();
  if (filters?.status) params.set("status", filters.status);
  if (filters?.cliType) params.set("cliType", filters.cliType);
  if (filters?.hasLessons) params.set("hasLessons", "1");
  if (filters?.staleOnly) params.set("stale", "1");
  if (filters?.awaitingResponseOnly) params.set("awaitingResponse", "1");
  if (filters?.search) params.set("search", filters.search);
  if (filters?.sortBy) params.set("sortBy", filters.sortBy);
  const query = params.toString();
  return `/api/sessions${query ? `?${query}` : ""}`;
}

export const useSessionsStore = create<SessionsState>((set, get) => ({
  sessions: [],
  loading: false,
  connectionState: "connecting",
  lastSyncAt: null,
  unreadBySession: {},

  fetchSessions: async (filters) => {
    set({ loading: true });
    try {
      const url = buildSessionsUrl(filters);
      let lastError: unknown;

      for (let attempt = 0; attempt < 2; attempt += 1) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 3000);

        try {
          const res = await fetch(url, {
            cache: "no-store",
            signal: controller.signal,
          });

          if (!res.ok) {
            throw new Error(`Failed to fetch sessions: ${res.status}`);
          }

          const sessions = (await res.json()) as Session[];
          const unreadBySession = loadUnreadMap();
          window.clearTimeout(timeoutId);
          set({
            sessions,
            loading: false,
            lastSyncAt: new Date().toISOString(),
            unreadBySession,
          });
          return;
        } catch (error) {
          window.clearTimeout(timeoutId);
          lastError = error;
        }
      }

      throw lastError;
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
      set({ loading: false });
    }
  },

  addSession: (session) => {
    set((state) => {
      if (state.sessions.some((entry) => entry.id === session.id)) {
        return state;
      }

      const sessions = [{ ...session, promptCount: session.promptCount ?? 0 }, ...state.sessions].sort(
        (a, b) =>
          new Date(b.lastActivityTime ?? b.startTime).getTime() -
          new Date(a.lastActivityTime ?? a.startTime).getTime()
      );

      return {
        sessions,
        lastSyncAt: new Date().toISOString(),
      };
    });
  },

  updateSessionPrompt: (sessionId, prompt, promptCount) => {
    set((state) => ({
      sessions: state.sessions
        .map((session) => {
          if (session.id !== sessionId) return session;
          const existingPrompts = session.prompts || [];
          const alreadyExists = existingPrompts.some((entry) => entry.id === prompt.id);
          return {
            ...session,
            promptCount,
            lastPrompt: prompt.text,
            lastPromptAt: prompt.timestamp,
            lastActivityTime: prompt.timestamp,
            awaitingResponse: true,
            healthState: "awaiting-response" as const,
            prompts: alreadyExists ? existingPrompts : [...existingPrompts, prompt],
          };
        })
        .sort(
          (a, b) =>
            new Date(b.lastActivityTime ?? b.startTime).getTime() -
            new Date(a.lastActivityTime ?? a.startTime).getTime()
        ),
      lastSyncAt: new Date().toISOString(),
    }));
  },

  updatePromptResponse: (sessionId, promptId, response) => {
    set((state) => {
      const unreadBySession = {
        ...state.unreadBySession,
        [sessionId]: new Date().toISOString(),
      };
      persistUnreadMap(unreadBySession);

      return {
        sessions: state.sessions
          .map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  latestResponse: response,
                  lastResponseAt: new Date().toISOString(),
                  lastActivityTime: new Date().toISOString(),
                  awaitingResponse: false,
                  healthState: "active-progress" as const,
                  prompts: (session.prompts || []).map((prompt) =>
                    prompt.id === promptId ? { ...prompt, response } : prompt
                  ),
                }
              : session
          )
          .sort(
            (a, b) =>
              new Date(b.lastActivityTime ?? b.startTime).getTime() -
              new Date(a.lastActivityTime ?? a.startTime).getTime()
          ),
        unreadBySession,
        lastSyncAt: new Date().toISOString(),
      };
    });
  },

  closeSession: (sessionId) => {
    set((state) => ({
      sessions: state.sessions.map((session) =>
        session.id === sessionId
          ? {
              ...session,
              status: "closed" as const,
              endTime: new Date().toISOString(),
              healthState: "closed" as const,
            }
          : session
      ),
      lastSyncAt: new Date().toISOString(),
    }));
  },

  setConnectionState: (connectionState) => {
    set({
      connectionState,
      lastSyncAt: connectionState === "connected" ? new Date().toISOString() : get().lastSyncAt,
    });
  },

  markSessionRead: (sessionId) => {
    set((state) => {
      const unreadBySession = { ...state.unreadBySession };
      delete unreadBySession[sessionId];
      persistUnreadMap(unreadBySession);
      return { unreadBySession };
    });
  },
}));
