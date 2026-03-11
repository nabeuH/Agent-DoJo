"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SessionCard } from "@/components/session-card";
import { SearchFilter } from "@/components/search-filter";
import { useWebSocket } from "@/hooks/use-websocket";
import { useSessionsStore, type SessionFilters } from "@/stores/sessions";
import type { SavedView } from "@/lib/utils";
import {
  ArrowUpRight,
  BellRing,
  Command,
  Monitor,
  RadioTower,
  Save,
  Sparkles,
  TerminalSquare,
  Wifi,
  WifiOff,
} from "lucide-react";

const defaultViews = [
  { id: "codex-only", name: "Codex only", filters: { cliType: "codex" as const } },
  { id: "needs-review", name: "Needs review", filters: { hasLessons: true } },
  { id: "stale", name: "Stale", filters: { staleOnly: true } },
  { id: "awaiting-response", name: "Awaiting response", filters: { awaitingResponseOnly: true } },
];

export default function DashboardPage() {
  const { sessions, loading, fetchSessions, connectionState, lastSyncAt, unreadBySession } = useSessionsStore();
  const [filters, setFilters] = useState<SessionFilters>({ status: "active", sortBy: "latestActivity" });
  const [savedViews, setSavedViews] = useState<SavedView[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  useWebSocket();

  const handleSearch = useCallback((search: string) => {
    setFilters((current) => {
      if ((current.search ?? "") === search) {
        return current;
      }

      return { ...current, search };
    });
  }, []);

  useEffect(() => {
    fetchSessions(filters);
  }, [fetchSessions, filters]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    async function loadSavedViews() {
      const res = await fetch("/api/saved-views?scope=dashboard", { cache: "no-store" });
      if (!res.ok) return;
      setSavedViews((await res.json()) as SavedView[]);
    }
    void loadSavedViews();
  }, []);

  const activeSessions = sessions.filter((session) => session.status === "active");
  const totalPrompts = activeSessions.reduce((sum, session) => sum + (session.promptCount || 0), 0);
  const codexCount = activeSessions.filter((session) => session.cliType === "codex").length;
  const claudeCount = activeSessions.filter((session) => session.cliType === "claude").length;
  const alertCount = activeSessions.filter((session) => session.alertLevel && session.alertLevel !== "none").length;
  const unreadCount = Object.keys(unreadBySession).length;

  const commandItems = useMemo(
    () => [
      ...activeSessions.slice(0, 6).map((session) => ({
        id: session.id,
        label: `Open ${session.projectName}`,
        action: () => {
          window.location.href = `/sessions/${session.id}`;
        },
      })),
      ...defaultViews.map((view) => ({
        id: view.id,
        label: `Apply ${view.name}`,
        action: () => setFilters((current) => ({ ...current, ...view.filters, status: "active" })),
      })),
    ],
    [activeSessions]
  );

  const saveCurrentView = async () => {
    const name = window.prompt("Name this dashboard view");
    if (!name) return;
    const res = await fetch("/api/saved-views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, scope: "dashboard", filters }),
    });
    if (!res.ok) return;
    const next = (await res.json()) as SavedView;
    setSavedViews((current) => [next, ...current.filter((entry) => entry.id !== next.id)]);
  };

  const connectionLabel =
    connectionState === "connected"
      ? "Connected"
      : connectionState === "reconnecting"
        ? "Reconnecting"
        : connectionState === "connecting"
          ? "Connecting"
          : "Disconnected";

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
                Monitor Claude and Codex work in real time, detect stale or blocked sessions, save custom views,
                and jump directly into the threads that actually need attention.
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
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-4 py-2 text-sm font-medium text-sky-700 dark:text-sky-300">
                  <BellRing className="h-4 w-4" />
                  {unreadCount} unread response{unreadCount !== 1 ? "s" : ""}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-2">
              {[
                { label: "Active now", value: String(activeSessions.length).padStart(2, "0"), icon: Monitor },
                { label: "Claude sessions", value: String(claudeCount).padStart(2, "0"), icon: TerminalSquare },
                { label: "Codex sessions", value: String(codexCount).padStart(2, "0"), icon: ArrowUpRight },
                { label: "Alerts", value: String(alertCount).padStart(2, "0"), icon: BellRing },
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
              <div className="rounded-[24px] border border-zinc-200/80 bg-white/88 p-5 text-zinc-900 dark:border-zinc-800/80 dark:bg-zinc-950/72 dark:text-white">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-300/80">
                    Connection
                  </div>
                  {connectionState === "connected" ? (
                    <Wifi className="h-4 w-4 text-emerald-500 dark:text-emerald-300" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-amber-500 dark:text-amber-300" />
                  )}
                </div>
                <p className="mt-4 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                  {connectionLabel}
                  {lastSyncAt ? ` · last sync ${new Date(lastSyncAt).toLocaleTimeString()}` : ""}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 flex flex-col gap-4 rounded-[28px] border border-zinc-200/80 bg-white/85 p-5 shadow-[0_20px_60px_-45px_rgba(15,23,42,0.28)] dark:border-zinc-900/90 dark:bg-black/75 dark:shadow-[0_24px_80px_-50px_rgba(0,0,0,0.8)]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[260px] flex-1">
              <SearchFilter
                onSearch={handleSearch}
                placeholder="Search active sessions by project, ID, or directory..."
              />
            </div>
            <select
              value={filters.cliType ?? ""}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  cliType: event.target.value as SessionFilters["cliType"],
                }))
              }
              className="rounded-xl border border-zinc-300/80 bg-white px-4 py-2.5 text-sm text-zinc-800 shadow-sm transition-all focus:border-emerald-500/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 dark:border-zinc-800/90 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-none dark:focus:border-zinc-700"
            >
              <option value="">All CLIs</option>
              <option value="claude">Claude</option>
              <option value="codex">Codex</option>
            </select>
            <label className="inline-flex items-center gap-2 rounded-xl border border-zinc-300/80 bg-white px-4 py-2.5 text-sm text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-800/90 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-none dark:hover:bg-zinc-800">
              <input
                type="checkbox"
                checked={Boolean(filters.hasLessons)}
                onChange={(event) => setFilters((current) => ({ ...current, hasLessons: event.target.checked }))}
                className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-emerald-500"
              />
              Sessions with lessons
            </label>
            <label className="inline-flex items-center gap-2 rounded-xl border border-zinc-300/80 bg-white px-4 py-2.5 text-sm text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-800/90 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-none dark:hover:bg-zinc-800">
              <input
                type="checkbox"
                checked={Boolean(filters.staleOnly)}
                onChange={(event) => setFilters((current) => ({ ...current, staleOnly: event.target.checked }))}
                className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-emerald-500"
              />
              Stale only
            </label>
            <button
              type="button"
              onClick={saveCurrentView}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white"
            >
              <Save className="h-4 w-4" />
              Save view
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300/80 bg-white px-4 py-2.5 text-sm text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-800/90 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-none dark:hover:bg-zinc-800"
            >
              <Command className="h-4 w-4" />
              Command palette
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {[...defaultViews, ...savedViews].map((view) => (
              <button
                key={view.id}
                type="button"
                onClick={() =>
                  setFilters({
                    status: "active",
                    sortBy: "latestActivity",
                    ...(view.filters as SessionFilters),
                  })
                }
                className="rounded-full border border-zinc-300/80 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-800/90 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-none dark:hover:bg-zinc-800"
              >
                {view.name}
              </button>
            ))}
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
                Sorted by latest activity, with health signals, unread responses, and quick actions built into each card.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="panel-surface h-56 shimmer" />
              ))}
            </div>
          ) : activeSessions.length === 0 ? (
            <div className="panel-surface animate-fade-in py-24 text-center">
              <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/80">
                <Monitor className="w-7 h-7 text-zinc-500 dark:text-zinc-600" strokeWidth={1.5} />
              </div>
              <h2 className="mb-2 text-xl font-medium text-zinc-700 dark:text-zinc-300">No active sessions</h2>
              <p className="mx-auto max-w-md text-sm leading-7 text-zinc-500 dark:text-zinc-500">
                Sessions will appear here when you start Claude Code or Codex. This view updates through the live WebSocket feed.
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

        {paletteOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/55 p-6 backdrop-blur-sm">
            <div className="mt-24 w-full max-w-2xl rounded-[28px] border border-zinc-200/80 bg-white/95 p-4 shadow-2xl dark:border-zinc-800/80 dark:bg-zinc-950/95">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">Command palette</h3>
                <button type="button" onClick={() => setPaletteOpen(false)} className="text-sm text-zinc-500">
                  Close
                </button>
              </div>
              <div className="space-y-2">
                {commandItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.action();
                      setPaletteOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-zinc-200/80 px-4 py-3 text-left text-sm hover:bg-zinc-50 dark:border-zinc-800/80 dark:hover:bg-zinc-900/80"
                  >
                    <span>{item.label}</span>
                    <Command className="h-4 w-4 text-zinc-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
