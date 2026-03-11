import { create } from "zustand";
import type { Session, Prompt } from "@/lib/utils";

interface SessionsState {
  sessions: Session[];
  loading: boolean;
  fetchSessions: (status?: string) => Promise<void>;
  addSession: (session: Session) => void;
  updateSessionPrompt: (sessionId: string, prompt: Prompt, promptCount: number) => void;
  updatePromptResponse: (sessionId: string, promptId: number, response: string) => void;
  closeSession: (sessionId: string) => void;
}

export const useSessionsStore = create<SessionsState>((set, get) => ({
  sessions: [],
  loading: false,

  fetchSessions: async (status?: string) => {
    set({ loading: true });
    try {
      const url = status
        ? `/api/sessions?status=${status}`
        : "/api/sessions";
      const res = await fetch(url);
      const sessions = await res.json();
      set({ sessions, loading: false });
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
      set({ loading: false });
    }
  },

  addSession: (session: Session) => {
    set((state) => {
      // Deduplicate: skip if session with this ID already exists in the store
      if (state.sessions.some((s) => s.id === session.id)) {
        return state;
      }
      return {
        sessions: [{ ...session, promptCount: 0 }, ...state.sessions],
      };
    });
  },

  updateSessionPrompt: (sessionId: string, prompt: Prompt, promptCount: number) => {
    set((state) => ({
      sessions: state.sessions.map((s) => {
        if (s.id !== sessionId) return s;
        // Avoid duplicate prompts (e.g., if WS message arrives twice)
        const existingPrompts = s.prompts || [];
        const alreadyExists = existingPrompts.some((p) => p.id === prompt.id);
        return {
          ...s,
          promptCount,
          lastPrompt: prompt.text,
          prompts: alreadyExists ? existingPrompts : [...existingPrompts, prompt],
        };
      }),
    }));
  },

  updatePromptResponse: (sessionId: string, promptId: number, response: string) => {
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              prompts: (s.prompts || []).map((p) =>
                p.id === promptId ? { ...p, response } : p
              ),
            }
          : s
      ),
    }));
  },

  closeSession: (sessionId: string) => {
    set((state) => {
      // If this session isn't in the store, no-op to avoid unnecessary re-renders
      if (!state.sessions.some((s) => s.id === sessionId)) {
        return state;
      }
      return {
        sessions: state.sessions.map((s) =>
          s.id === sessionId
            ? { ...s, status: "closed" as const, endTime: new Date().toISOString() }
            : s
        ),
      };
    });
  },
}));
