"use client";

import { useEffect } from "react";
import { useSessionsStore } from "@/stores/sessions";
import { useWebSocket } from "@/hooks/use-websocket";
import { Header } from "@/components/header";
import { SessionCard } from "@/components/session-card";
import { Monitor } from "lucide-react";

export default function DashboardPage() {
  const { sessions, loading, fetchSessions } = useSessionsStore();
  useWebSocket();

  useEffect(() => {
    fetchSessions("active");
  }, [fetchSessions]);

  const activeSessions = sessions.filter((s) => s.status === "active");

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Active Sessions
            </h1>
            <p className="text-sm text-zinc-600 mt-2 font-light dark:text-zinc-500">
              {activeSessions.length} session{activeSessions.length !== 1 ? "s" : ""} running
            </p>
          </div>
          {activeSessions.length > 0 && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs font-medium text-emerald-400">Live</span>
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-5 h-40 shimmer dark:border-zinc-800/60 dark:bg-zinc-900/30"
              />
            ))}
          </div>
        ) : activeSessions.length === 0 ? (
          <div className="text-center py-24 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-100 border border-zinc-200 mb-5 dark:bg-zinc-900/80 dark:border-zinc-800">
              <Monitor className="w-7 h-7 text-zinc-500 dark:text-zinc-600" strokeWidth={1.5} />
            </div>
            <h2 className="text-lg font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              No active sessions
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-600 max-w-sm mx-auto leading-relaxed">
              Sessions will appear here when you start Claude Code.
              They update in real-time via WebSocket.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {activeSessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
