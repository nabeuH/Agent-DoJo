"use client";

import { useEffect } from "react";
import { useSessionsStore } from "@/stores/sessions";
import { useWebSocket } from "@/hooks/use-websocket";
import { SessionCard } from "@/components/session-card";
import { ArrowUpRight, Monitor, RadioTower, Sparkles, TerminalSquare } from "lucide-react";

export default function DashboardPage() {
  const { sessions, loading, fetchSessions } = useSessionsStore();
  useWebSocket();

  useEffect(() => {
    fetchSessions("active");
  }, [fetchSessions]);

  const activeSessions = sessions.filter((s) => s.status === "active");
  const totalPrompts = activeSessions.reduce((sum, session) => sum + (session.promptCount || 0), 0);
  const codexCount = activeSessions.filter((session) => session.cliType === "codex").length;
  const claudeCount = activeSessions.filter((session) => session.cliType === "claude").length;

  return (
    <div className="min-h-screen">
      <main className="page-wrap">
        <section className="panel-surface mesh-glow relative overflow-hidden p-6 lg:p-8">
          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <div className="section-kicker">Live Operations</div>
              <h1 className="display-title mt-4 max-w-4xl text-zinc-950 dark:text-zinc-50">
                Welcome to the DoJo
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-600 dark:text-zinc-400">
                Monitor Claude and Codex work in real time, jump straight into the prompt stream,
                and understand which projects are moving without digging through raw logs first.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                  <RadioTower className="h-4 w-4" />
                  {activeSessions.length} live session{activeSessions.length !== 1 ? "s" : ""}
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white/80 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-800/80 dark:bg-zinc-950/70 dark:text-zinc-300">
                  <Sparkles className="h-4 w-4" />
                  {totalPrompts} prompts flowing through the system
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-2">
              {[
                { label: "Active now", value: String(activeSessions.length).padStart(2, "0"), icon: Monitor },
                { label: "Claude sessions", value: String(claudeCount).padStart(2, "0"), icon: TerminalSquare },
                { label: "Codex sessions", value: String(codexCount).padStart(2, "0"), icon: ArrowUpRight },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[24px] border border-zinc-200/80 bg-white/88 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/72"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-500">{stat.label}</p>
                    <stat.icon className="h-4 w-4 text-emerald-500" />
                  </div>
                  <div className="mt-6 text-4xl font-semibold tracking-[-0.08em] text-zinc-950 dark:text-zinc-50">
                    {stat.value}
                  </div>
                </div>
              ))}
              <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-950 p-5 text-white dark:border-zinc-800/80">
                <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-emerald-300/80">
                  Why this view exists
                </div>
                <p className="mt-4 text-sm leading-7 text-zinc-300">
                  See what is running, where, and whether it needs attention.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <div className="section-kicker">Sessions</div>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.06em] text-zinc-950 dark:text-zinc-50">
                Active sessions
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Jump directly into a running agent conversation, inspect prompt volume, and spot stale work before context is lost.
              </p>
            </div>
            {activeSessions.length > 0 && (
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
                <span className="text-xs font-medium uppercase tracking-[0.22em] text-emerald-700 dark:text-emerald-300">
                  Live feed
                </span>
              </div>
            )}
          </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="panel-surface h-56 shimmer"
              />
            ))}
          </div>
        ) : activeSessions.length === 0 ? (
          <div className="panel-surface animate-fade-in py-24 text-center">
            <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/80">
              <Monitor className="w-7 h-7 text-zinc-500 dark:text-zinc-600" strokeWidth={1.5} />
            </div>
            <h2 className="mb-2 text-xl font-medium text-zinc-700 dark:text-zinc-300">
              No active sessions
            </h2>
            <p className="mx-auto max-w-md text-sm leading-7 text-zinc-500 dark:text-zinc-500">
              Sessions will appear here when you start Claude Code.
              They update in real-time via WebSocket.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 stagger-children">
            {activeSessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        )}
        </section>
      </main>
    </div>
  );
}
