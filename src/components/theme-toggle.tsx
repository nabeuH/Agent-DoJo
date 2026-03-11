"use client";

import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useThemeStore } from "@/stores/theme";

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  const isDark = theme === "dark";

  const handleToggle = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/70 focus:ring-offset-2",
        "bg-white/70 border-zinc-200/80 text-zinc-700 shadow-sm hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 focus:ring-offset-zinc-50",
        "dark:bg-zinc-900/70 dark:border-zinc-700/80 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-50 dark:hover:border-zinc-600 dark:focus:ring-offset-zinc-950"
      )}
    >
      <Sun
        className={cn(
          "h-4 w-4 transition-all",
          isDark ? "scale-0 opacity-0" : "scale-100 opacity-100"
        )}
      />
      <Moon
        className={cn(
          "absolute h-4 w-4 transition-all",
          isDark ? "scale-100 opacity-100" : "scale-0 opacity-0"
        )}
      />
    </button>
  );
}

