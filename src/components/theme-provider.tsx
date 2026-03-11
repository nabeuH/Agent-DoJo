"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/stores/theme";

const THEME_STORAGE_KEY = "agents-dashboard-theme";

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const theme = useThemeStore((state) => state.theme);
  const initialized = useThemeStore((state) => state.initialized);
  const initializeTheme = useThemeStore((state) => state.initializeTheme);

  useEffect(() => {
    if (!initialized) {
      initializeTheme();
    }
  }, [initialized, initializeTheme]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const root = document.documentElement;
    root.classList.add("disable-transitions");

    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.style.colorScheme = theme;

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }

    const raf = requestAnimationFrame(() => {
      root.offsetHeight;
      root.classList.remove("disable-transitions");
    });

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("disable-transitions");
    };
  }, [theme]);

  return <>{children}</>;
}
