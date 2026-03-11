"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDuration, type Session } from "@/lib/utils";
import { CliTypeBadge, HealthBadge, StatusIndicator } from "./status-indicator";
import { Clock, MessageSquare, FolderOpen, ArrowUpRight, BellDot, Copy, ExternalLink } from "lucide-react";
import { useSessionsStore } from "@/stores/sessions";

interface SessionCardProps {
  session: Session;
}

export function SessionCard({ session }: SessionCardProps) {
  const displayId = session.id.startsWith("codex:")
    ? session.id.replace("codex:", "")
    : session.id;
  const [duration, setDuration] = useState(
    formatDuration(session.startTime, session.endTime)
  );
  const unreadAt = useSessionsStore((state) => state.unreadBySession[session.id]);

  useEffect(() => {
    if (session.status !== "active") return;

    const interval = setInterval(() => {
      setDuration(formatDuration(session.startTime, session.endTime));
    }, 1000);

    return () => clearInterval(interval);
  }, [session.startTime, session.endTime, session.status]);

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    await navigator.clipboard.writeText(
      JSON.stringify(
        {
          id: session.id,
          cwd: session.cwd,
          status: session.status,
          cliType: session.cliType,
          lastActivityTime: session.lastActivityTime,
        },
        null,
        2
      )
    );
  };

  const handleOpen = async (event: React.MouseEvent<HTMLButtonElement>, action: "open-directory" | "open-log", target?: string | null) => {
    event.preventDefault();
    event.stopPropagation();
    if (!target) return;
    await fetch("/api/session-actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, target }),
    });
  };

  return (
    <Link href={`/sessions/${session.id}`}>
      <div className="group panel-surface relative cursor-pointer overflow-hidden p-5 opacity-0 animate-slide-up transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 dark:hover:border-zinc-700/80">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-emerald-500/8 to-transparent opacity-70" />
        <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-emerald-500/20 to-transparent" />

        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5">
            <StatusIndicator status={session.status} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-500 dark:text-zinc-500">
                Session
              </p>
              <h3 className="truncate text-lg font-semibold tracking-[-0.05em] text-zinc-950 dark:text-zinc-50">
                {session.projectName}
              </h3>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-full border border-zinc-200/80 bg-white/80 px-2 py-1 text-[11px] font-mono text-zinc-500 dark:border-zinc-800/70 dark:bg-zinc-900/70 dark:text-zinc-500">
              {displayId.slice(0, 8)}
            </span>
            <ArrowUpRight className="h-4 w-4 text-zinc-400 transition group-hover:text-zinc-900 dark:text-zinc-600 dark:group-hover:text-zinc-200" />
          </div>
        </div>

        <div className="relative mt-5 flex flex-wrap items-center gap-2">
          <CliTypeBadge cliType={session.cliType} />
          <HealthBadge healthState={session.healthState} alertLevel={session.alertLevel} />
          <span className="rounded-full border border-zinc-200/80 bg-zinc-100/85 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800/70 dark:bg-zinc-900/80 dark:text-zinc-400">
            {session.status === "active" ? "Realtime updates" : "Closed session"}
          </span>
          {unreadAt && (
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/20 bg-sky-500/10 px-2.5 py-1 text-xs font-medium text-sky-600 dark:text-sky-300">
              <BellDot className="h-3 w-3" />
              New response
            </span>
          )}
        </div>

        <div className="relative mt-5 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-600" />
          <p className="truncate font-mono text-xs">
            {session.cwd}
          </p>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-3 dark:border-zinc-800/70 dark:bg-zinc-900/70">
            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-500">
              <Clock className="h-3.5 w-3.5" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em]">Duration</span>
            </div>
            <div className="mt-2 text-base font-semibold tracking-[-0.04em] text-zinc-950 dark:text-zinc-100">
              {duration}
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-3 dark:border-zinc-800/70 dark:bg-zinc-900/70">
            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-500">
              <MessageSquare className="h-3.5 w-3.5" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em]">Prompts</span>
            </div>
            <div className="mt-2 text-base font-semibold tracking-[-0.04em] text-zinc-950 dark:text-zinc-100">
              {session.promptCount || 0}
            </div>
          </div>
        </div>

        {session.lastPrompt && (
          <div className="relative mt-5 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/70">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-500 dark:text-zinc-500">
              Latest prompt
            </p>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {session.lastPrompt}
            </p>
          </div>
        )}

        <div className="relative mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 bg-white/80 px-2.5 py-1.5 text-xs text-zinc-600 hover:text-zinc-900 dark:border-zinc-800/70 dark:bg-zinc-950/80 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <Copy className="h-3 w-3" />
            Copy
          </button>
          <button
            type="button"
            onClick={(event) => handleOpen(event, "open-directory", session.cwd)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 bg-white/80 px-2.5 py-1.5 text-xs text-zinc-600 hover:text-zinc-900 dark:border-zinc-800/70 dark:bg-zinc-950/80 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ExternalLink className="h-3 w-3" />
            Open dir
          </button>
          {session.logPath && (
            <button
              type="button"
              onClick={(event) => handleOpen(event, "open-log", session.logPath)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 bg-white/80 px-2.5 py-1.5 text-xs text-zinc-600 hover:text-zinc-900 dark:border-zinc-800/70 dark:bg-zinc-950/80 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <ExternalLink className="h-3 w-3" />
              Logs
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}
