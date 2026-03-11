"use client";

import { useCallback, useEffect, useState } from "react";
import { SearchFilter } from "@/components/search-filter";
import { SessionTable } from "@/components/session-table";
import { useSessionsStore } from "@/stores/sessions";
import { useWebSocket } from "@/hooks/use-websocket";

export default function ArchivePage() {
  const { sessions, loading, fetchSessions } = useSessionsStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [cliType, setCliType] = useState("");
  const [hasLessons, setHasLessons] = useState(false);
  const [minPromptCount, setMinPromptCount] = useState("");
  useWebSocket();

  const load = useCallback(() => {
    const params = new URLSearchParams();
    params.set("status", "closed");
    if (searchQuery) params.set("search", searchQuery);
    if (cliType) params.set("cliType", cliType);
    if (hasLessons) params.set("hasLessons", "1");
    if (minPromptCount) params.set("minPromptCount", minPromptCount);
    params.set("sortBy", "latestActivity");
    fetch(`/api/sessions?${params.toString()}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        useSessionsStore.setState({ sessions: data, loading: false });
      })
      .catch((error) => {
        console.error("Failed to load archive sessions:", error);
        useSessionsStore.setState({ loading: false });
      });
  }, [searchQuery, cliType, hasLessons, minPromptCount]);

  useEffect(() => {
    useSessionsStore.setState({ loading: true });
    load();
  }, [load, fetchSessions]);

  const closedSessions = sessions.filter((session) => session.status === "closed");

  return (
    <div className="min-h-screen">
      <main className="page-wrap">
        <section className="panel-surface mesh-glow relative overflow-hidden p-6 lg:p-8">
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="section-kicker">Archive</div>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.07em] text-zinc-950 dark:text-zinc-50 sm:text-5xl">
                Closed sessions, ready for review.
              </h1>
              <p className="mt-4 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                Filter historical runs by project, CLI type, prompt volume, and whether they generated lessons or review debt.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">Closed sessions</div>
                <div className="mt-3 text-3xl font-semibold tracking-[-0.08em] text-zinc-950 dark:text-zinc-50">{closedSessions.length}</div>
              </div>
              <div className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">With lessons</div>
                <div className="mt-3 text-3xl font-semibold tracking-[-0.08em] text-zinc-950 dark:text-zinc-50">
                  {closedSessions.filter((session) => (session.lessonCount ?? 0) > 0).length}
                </div>
              </div>
              <div className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">Avg prompts</div>
                <div className="mt-3 text-3xl font-semibold tracking-[-0.08em] text-zinc-950 dark:text-zinc-50">
                  {closedSessions.length
                    ? Math.round(
                        closedSessions.reduce((sum, session) => sum + (session.promptCount ?? 0), 0) / closedSessions.length
                      )
                    : 0}
                </div>
              </div>
              <div className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">Use this view</div>
                <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-300">Summarize outcomes after work is done, not only while it is live.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.3fr_repeat(3,0.45fr)]">
          <SearchFilter onSearch={setSearchQuery} placeholder="Search by project, ID, or directory..." />
          <select
            value={cliType}
            onChange={(event) => setCliType(event.target.value)}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-800/80 dark:bg-zinc-900/60"
          >
            <option value="">All CLIs</option>
            <option value="claude">Claude</option>
            <option value="codex">Codex</option>
          </select>
          <input
            value={minPromptCount}
            onChange={(event) => setMinPromptCount(event.target.value)}
            placeholder="Min prompts"
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-800/80 dark:bg-zinc-900/60"
          />
          <label className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-800/80 dark:bg-zinc-900/60">
            <input type="checkbox" checked={hasLessons} onChange={(event) => setHasLessons(event.target.checked)} />
            Has lessons
          </label>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="panel-surface h-14 shimmer" />
              ))}
            </div>
          ) : (
            <SessionTable sessions={closedSessions} />
          )}
        </div>
      </main>
    </div>
  );
}
