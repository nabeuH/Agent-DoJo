import { create } from "zustand";
import type { Lesson } from "@/lib/utils";

interface LessonStats {
  total: number;
  bySeverity: Record<string, number>;
  byAgent: Record<string, number>;
  resolved: number;
  unresolved: number;
}

interface LessonFilters {
  agent?: string;
  category?: string;
  severity?: string;
}

interface LessonsState {
  lessons: Lesson[];
  stats: LessonStats | null;
  loading: boolean;
  fetchLessons: (filters?: LessonFilters) => Promise<void>;
  addLesson: (lesson: Lesson) => void;
  deleteLesson: (id: number) => Promise<boolean>;
  removeLesson: (id: number) => void;
  updateLessonState: (id: number, fields: Partial<Pick<Lesson, "resolved" | "applied">>) => Promise<boolean>;
}

export const useLessonsStore = create<LessonsState>((set, get) => ({
  lessons: [],
  stats: null,
  loading: false,

  fetchLessons: async (filters?: LessonFilters) => {
    set({ loading: true });
    try {
      const params = new URLSearchParams();
      if (filters?.agent) params.set("agent", filters.agent);
      if (filters?.category) params.set("category", filters.category);
      if (filters?.severity) params.set("severity", filters.severity);

      const url = `/api/lessons${params.toString() ? `?${params.toString()}` : ""}`;
      const res = await fetch(url);
      const data = await res.json();
      set({ lessons: data.lessons, stats: data.stats, loading: false });
    } catch (error) {
      console.error("Failed to fetch lessons:", error);
      set({ loading: false });
    }
  },

  addLesson: (lesson: Lesson) => {
    set((state) => ({
      lessons: [lesson, ...state.lessons],
      stats: state.stats
        ? {
            ...state.stats,
            total: state.stats.total + 1,
            unresolved: state.stats.unresolved + 1,
            bySeverity: {
              ...state.stats.bySeverity,
              [lesson.severity]: (state.stats.bySeverity[lesson.severity] || 0) + 1,
            },
            byAgent: {
              ...state.stats.byAgent,
              [lesson.agent]: (state.stats.byAgent[lesson.agent] || 0) + 1,
            },
          }
        : null,
    }));
  },

  deleteLesson: async (id: number) => {
    try {
      const res = await fetch(`/api/lessons?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        get().removeLesson(id);
        return true;
      }
    } catch (error) {
      console.error("Failed to delete lesson:", error);
    }

    return false;
  },

  updateLessonState: async (id, fields) => {
    try {
      const res = await fetch("/api/lessons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...fields }),
      });

      if (!res.ok) {
        return false;
      }

      const body = (await res.json()) as { lesson: Lesson };
      set((state) => ({
        lessons: state.lessons.map((lesson) =>
          lesson.id === id ? { ...lesson, ...body.lesson } : lesson
        ),
      }));

      await get().fetchLessons();
      return true;
    } catch (error) {
      console.error("Failed to update lesson state:", error);
      return false;
    }
  },

  removeLesson: (id: number) => {
    set((state) => {
      const lesson = state.lessons.find((entry) => entry.id === id);
      if (!lesson) {
        return state;
      }

      const nextBySeverity = { ...state.stats?.bySeverity };
      const nextByAgent = { ...state.stats?.byAgent };

      if (nextBySeverity[lesson.severity]) {
        nextBySeverity[lesson.severity] -= 1;
        if (nextBySeverity[lesson.severity] <= 0) {
          delete nextBySeverity[lesson.severity];
        }
      }

      if (nextByAgent[lesson.agent]) {
        nextByAgent[lesson.agent] -= 1;
        if (nextByAgent[lesson.agent] <= 0) {
          delete nextByAgent[lesson.agent];
        }
      }

      return {
        lessons: state.lessons.filter((entry) => entry.id !== id),
        stats: state.stats
          ? {
              ...state.stats,
              total: Math.max(0, state.stats.total - 1),
              resolved: lesson.resolved ? Math.max(0, state.stats.resolved - 1) : state.stats.resolved,
              unresolved: lesson.resolved
                ? state.stats.unresolved
                : Math.max(0, state.stats.unresolved - 1),
              bySeverity: nextBySeverity,
              byAgent: nextByAgent,
            }
          : null,
      };
    });
  },
}));

/** @deprecated Use useLessonsStore instead */
export const useMistakesStore = useLessonsStore;
