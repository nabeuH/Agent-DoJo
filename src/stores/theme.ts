import { create } from "zustand";

export type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  initialized: boolean;
  setTheme: (next: Theme) => void;
  initializeTheme: () => void;
}

const THEME_STORAGE_KEY = "agents-dashboard-theme";

export const useThemeStore = create<ThemeState>((set, get) => ({
  // Default to dark until we can read from the browser
  theme: "dark",
  initialized: false,

  setTheme: (next: Theme) => {
    set({ theme: next });
  },

  initializeTheme: () => {
    if (get().initialized) return;
    if (typeof window === "undefined") return;

    let resolved: Theme = "dark";

    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "light" || stored === "dark") {
        resolved = stored;
      } else if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        resolved = "dark";
      } else {
        resolved = "light";
      }
    } catch {
      if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        resolved = "dark";
      } else {
        resolved = "light";
      }
    }

    set({ theme: resolved, initialized: true });
  },
}));

