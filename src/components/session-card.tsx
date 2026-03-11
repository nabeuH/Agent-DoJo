"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDuration, type Session } from "@/lib/utils";
import { CliTypeBadge, StatusIndicator } from "./status-indicator";
import { Clock, MessageSquare, FolderOpen, ArrowUpRight } from "lucide-react";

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

  useEffect(() => {
    if (session.status !== "active") return;

    const interval = setInterval(() => {
      setDuration(formatDuration(session.startTime, session.endTime));
    }, 1000);

    return () => clearInterval(interval);
  }, [session.startTime, session.endTime, session.status]);

  return (
    <Link href={`/sessions/${session.id}`}>
      <div className="group relative rounded-xl border border-zinc-200 bg-white p-5 transition-all duration-200 hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md hover:shadow-zinc-200/60 cursor-pointer opacity-0 animate-slide-up dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-700/80 dark:hover:bg-zinc-900/70 dark:hover:shadow-lg dark:hover:shadow-zinc-950/50">
        {/* Subtle top glow on hover */}
        <div className="absolute inset-x-0 top-0 h-px rounded-t-xl bg-gradient-to-r from-transparent via-emerald-500/0 to-transparent group-hover:via-emerald-500/30 transition-all duration-300" />

        {/* Header row */}
        <div className="flex items-start justify-between mb-3.5 gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <StatusIndicator status={session.status} />
            <h3 className="font-semibold text-zinc-900 truncate text-[15px] dark:text-zinc-100">
              {session.projectName}
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <CliTypeBadge cliType={session.cliType} />
            <span className="text-2xs font-mono text-zinc-600 bg-zinc-100 px-1.5 py-0.5 rounded dark:bg-zinc-800/60 dark:text-zinc-600">
              {displayId.slice(0, 8)}
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200 dark:text-zinc-600" />
          </div>
        </div>

        {/* Directory */}
        <div className="flex items-center gap-1.5 mb-4">
          <FolderOpen className="w-3 h-3 text-zinc-500 shrink-0 dark:text-zinc-600" />
          <p className="text-xs text-zinc-600 font-mono truncate dark:text-zinc-500">
            {session.cwd}
          </p>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
            <Clock className="w-3.5 h-3.5 text-zinc-500" />
            <span className="tabular-nums text-[13px]">{duration}</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-500">
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="text-[13px]">
              {session.promptCount || 0} prompt{(session.promptCount || 0) !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Last prompt preview */}
        {session.lastPrompt && (
          <div className="mt-3.5 pt-3.5 border-t border-zinc-100 dark:border-zinc-800/60">
            <p className="text-xs text-zinc-600 truncate leading-relaxed dark:text-zinc-500">
              {session.lastPrompt}
            </p>
          </div>
        )}
      </div>
    </Link>
  );
}
