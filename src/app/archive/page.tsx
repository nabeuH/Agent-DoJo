"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSessionsStore } from "@/stores/sessions";
import { useWebSocket } from "@/hooks/use-websocket";
import { SessionTable } from "@/components/session-table";
import { SearchFilter } from "@/components/search-filter";
import type { Session } from "@/lib/utils";

export default function ArchivePage() {
  const { sessions, loading, fetchSessions } = useSessionsStore();
  const [searchQuery, setSearchQuery] = useState("");
  const emptyFetchRetriesRef = useRef(0);
  useWebSocket();

  useEffect(() => {
    emptyFetchRetriesRef.current = 0;
    fetchSessions("closed");
  }, [fetchSessions]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const closedSessions = sessions.filter((s) => s.status === "closed");

  const filteredSessions = searchQuery
    ? closedSessions.filter((s) => {
        const q = searchQuery.toLowerCase();
        return (
          s.projectName.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          s.cwd.toLowerCase().includes(q)
        );
      })
    : closedSessions;

  useEffect(() => {
    if (loading || closedSessions.length > 0 || emptyFetchRetriesRef.current >= 4) {
      return;
    }

    emptyFetchRetriesRef.current += 1;
    const retryId = window.setTimeout(() => {
      fetchSessions("closed");
    }, 500);

    return () => window.clearTimeout(retryId);
  }, [closedSessions.length, fetchSessions, loading]);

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
                Search historical runs, compare prompt volume, and reopen context without digging through logs or old terminals.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">Closed sessions</div>
                <div className="mt-3 text-3xl font-semibold tracking-[-0.08em] text-zinc-950 dark:text-zinc-50">
                  {closedSessions.length}
                </div>
              </div>
              <div className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">Filtered</div>
                <div className="mt-3 text-3xl font-semibold tracking-[-0.08em] text-zinc-950 dark:text-zinc-50">
                  {filteredSessions.length}
                </div>
              </div>
              <div className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">Use this view</div>
                <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-300">Find patterns after work is done, not just while it is live.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 mb-8 max-w-md">
          <SearchFilter onSearch={handleSearch} placeholder="Search by project, ID, or directory..." />
        </div>

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="panel-surface h-14 shimmer"
              />
            ))}
          </div>
        ) : (
          <SessionTable sessions={filteredSessions} />
        )}
      </main>
    </div>
  );
}
