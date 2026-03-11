"use client";

import { useCallback, useEffect, useState } from "react";
import { useSessionsStore } from "@/stores/sessions";
import { useWebSocket } from "@/hooks/use-websocket";
import { Header } from "@/components/header";
import { SessionTable } from "@/components/session-table";
import { SearchFilter } from "@/components/search-filter";
import type { Session } from "@/lib/utils";

export default function ArchivePage() {
  const { sessions, loading, fetchSessions } = useSessionsStore();
  const [searchQuery, setSearchQuery] = useState("");
  useWebSocket();

  useEffect(() => {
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

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Archive
            </h1>
            <p className="text-sm text-zinc-600 mt-2 font-light dark:text-zinc-500">
              {closedSessions.length} closed session{closedSessions.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <div className="mb-8 max-w-md">
          <SearchFilter onSearch={handleSearch} placeholder="Search by project, ID, or directory..." />
        </div>

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-zinc-200/80 bg-zinc-50 h-14 shimmer dark:border-zinc-800/60 dark:bg-zinc-900/30"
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
