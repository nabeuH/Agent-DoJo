"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDuration, formatTimestamp, type Session } from "@/lib/utils";
import { ArrowUpDown, ArrowUp, ArrowDown, Archive } from "lucide-react";
import { cn } from "@/lib/utils";
import { CliTypeBadge } from "./status-indicator";

interface SessionTableProps {
  sessions: Session[];
}

type SortKey = "projectName" | "startTime" | "endTime" | "promptCount";
type SortDir = "asc" | "desc";

export function SessionTable({ sessions }: SessionTableProps) {
  const router = useRouter();
  const [sortKey, setSortKey] = useState<SortKey>("startTime");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const sorted = [...sessions].sort((a, b) => {
    let cmp = 0;
    switch (sortKey) {
      case "projectName":
        cmp = a.projectName.localeCompare(b.projectName);
        break;
      case "startTime":
        cmp = new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
        break;
      case "endTime":
        cmp =
          new Date(a.endTime || 0).getTime() -
          new Date(b.endTime || 0).getTime();
        break;
      case "promptCount":
        cmp = (a.promptCount || 0) - (b.promptCount || 0);
        break;
    }
    return sortDir === "asc" ? cmp : -cmp;
  });

  function SortHeader({ label, sortKeyName }: { label: string; sortKeyName: SortKey }) {
    const isActive = sortKey === sortKeyName;
    return (
      <th
        className="text-left px-4 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider cursor-pointer hover:text-zinc-300 transition-colors select-none group"
        onClick={() => handleSort(sortKeyName)}
      >
        <span className="inline-flex items-center gap-1.5">
          {label}
          {isActive ? (
            sortDir === "asc" ? (
              <ArrowUp className="w-3 h-3 text-emerald-500" />
            ) : (
              <ArrowDown className="w-3 h-3 text-emerald-500" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
        </span>
      </th>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-100 border border-zinc-200 mb-5 dark:bg-zinc-900/80 dark:border-zinc-800">
          <Archive className="w-7 h-7 text-zinc-500 dark:text-zinc-600" strokeWidth={1.5} />
        </div>
        <h2 className="text-lg font-medium text-zinc-600 dark:text-zinc-400 mb-2">
          No archived sessions
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-600">
          Closed sessions will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white animate-fade-in shadow-sm dark:border-zinc-800/80 dark:bg-zinc-950/40 dark:shadow-none">
      <table className="w-full">
        <thead className="bg-zinc-50 border-b border-zinc-200 dark:bg-zinc-900/60 dark:border-zinc-800/60">
          <tr>
            <SortHeader label="Project" sortKeyName="projectName" />
            <th className="text-left px-4 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Session ID
            </th>
            <th className="text-left px-4 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Directory
            </th>
            <SortHeader label="Started" sortKeyName="startTime" />
            <SortHeader label="Ended" sortKeyName="endTime" />
            <th className="text-left px-4 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Duration
            </th>
            <SortHeader label="Prompts" sortKeyName="promptCount" />
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
          {sorted.map((session, index) => (
            <tr
              key={session.id}
              className={cn(
                "cursor-pointer transition-colors duration-150",
                index % 2 === 0 ? "bg-white" : "bg-zinc-50",
                "hover:bg-zinc-100 dark:hover:bg-zinc-800/40",
                "dark:bg-transparent dark:[&:nth-child(2n)]:bg-zinc-900/20"
              )}
              onClick={() => router.push(`/sessions/${session.id}`)}
            >
              <td className="px-4 py-3.5 text-sm text-zinc-900 font-medium dark:text-zinc-200">
                <div className="flex items-center gap-2">
                  <span>{session.projectName}</span>
                  <CliTypeBadge cliType={session.cliType} decorative />
                </div>
              </td>
              <td className="px-4 py-3.5">
                <span className="text-xs text-zinc-600 font-mono bg-zinc-100 px-1.5 py-0.5 rounded dark:text-zinc-500 dark:bg-zinc-800/50">
                  {(session.id.startsWith("codex:") ? session.id.replace("codex:", "") : session.id).slice(0, 8)}
                </span>
              </td>
              <td className="px-4 py-3.5 text-sm text-zinc-600 font-mono truncate max-w-[200px] dark:text-zinc-500">
                {session.cwd}
              </td>
              <td className="px-4 py-3.5 text-sm text-zinc-600 dark:text-zinc-400">
                {formatTimestamp(session.startTime)}
              </td>
              <td className="px-4 py-3.5 text-sm text-zinc-600 dark:text-zinc-400">
                {session.endTime ? formatTimestamp(session.endTime) : "-"}
              </td>
              <td className="px-4 py-3.5 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
                {formatDuration(session.startTime, session.endTime)}
              </td>
              <td className="px-4 py-3.5 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
                {session.promptCount || 0}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
