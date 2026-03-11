"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  LayoutDashboard,
  Archive,
  GitBranch,
  BookOpen,
  FolderKanban,
  KanbanSquare,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/task-board", label: "Task Board", icon: KanbanSquare },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/archive", label: "Archive", icon: Archive },
  { href: "/workflow", label: "Workflow", icon: GitBranch },
  { href: "/lessons", label: "Learnings", icon: BookOpen },
];

export function Header() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  useEffect(() => {
    const updateIndicator = () => {
      const nav = navRef.current;
      if (!nav) return;

      const active = nav.querySelector<HTMLElement>("[data-nav-active='true']");
      if (!active) {
        setIndicator((current) => ({ ...current, opacity: 0 }));
        return;
      }

      setIndicator({
        left: active.offsetLeft,
        width: active.offsetWidth,
        opacity: 1,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50">
      <div className="absolute inset-x-0 top-0 h-full border-b border-zinc-200/70 bg-white/72 backdrop-blur-2xl dark:border-zinc-800/70 dark:bg-zinc-950/72" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

      <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link
          href="/dashboard"
          aria-label="Agent Dojo"
          className="group flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 shadow-[0_0_0_1px_rgba(16,185,129,0.04)] transition-all duration-200 group-hover:border-emerald-500/35 group-hover:bg-emerald-500/15">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_18px_rgba(16,185,129,0.4)]" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-500 dark:text-zinc-500">
              Agent Ops
            </span>
            <span className="text-lg font-semibold tracking-[-0.05em] text-zinc-950 dark:text-zinc-50">
              DoJo
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <nav
            ref={navRef}
            className="relative flex max-w-[min(62vw,820px)] items-center gap-1 overflow-x-auto rounded-full border border-zinc-200/80 bg-white/80 p-1 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-950/80 dark:shadow-none"
          >
            <span
              aria-hidden="true"
              className="absolute bottom-1 top-1 rounded-full border border-emerald-500/50 bg-emerald-500/12 shadow-[0_10px_30px_-18px_rgba(16,185,129,0.65)] transition-[left,width,opacity] duration-300 ease-out dark:border-emerald-400/45 dark:bg-emerald-500/14"
              style={{
                left: indicator.left,
                width: indicator.width,
                opacity: indicator.opacity,
              }}
            />
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-nav-active={isActive ? "true" : "false"}
                  className={cn(
                    "relative z-10 flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100/80 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-900/80"
                  )}
                >
                  <Icon className="w-4 h-4" strokeWidth={isActive ? 2 : 1.5} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="rounded-full border border-zinc-200/80 bg-white/80 p-1 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-950/80 dark:shadow-none">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
