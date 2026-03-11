"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWebSocket } from "@/hooks/use-websocket";
import { useSessionsStore } from "@/stores/sessions";
import { PromptTimeline } from "@/components/prompt-timeline";
import { CliTypeBadge, StatusBadge } from "@/components/status-indicator";
import { formatDuration, formatTimestamp, type Session } from "@/lib/utils";
import {
  ArrowLeft,
  Hash,
  FolderOpen,
  Clock,
  MessageSquare,
  CalendarDays,
  CalendarCheck,
} from "lucide-react";

export default function SessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [duration, setDuration] = useState("");

  // Connect to WebSocket for live updates
  useWebSocket();
  const storeSession = useSessionsStore((state) =>
    state.sessions.find((s) => s.id === sessionId)
  );

  // Fetch session data on mount
  useEffect(() => {
    async function fetchSession() {
      try {
        const res = await fetch(`/api/sessions/${sessionId}`);
        if (res.status === 404) {
          setSession(null);
          setLoading(false);
          return;
        }
        const data = await res.json();
        setSession(data);
      } catch (error) {
        console.error("Failed to fetch session:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchSession();
  }, [sessionId]);

  // Merge store updates into local state for live prompt updates
  useEffect(() => {
    if (storeSession && session) {
      setSession((prev) => {
        if (!prev) return prev;

        // Merge prompts: start with API-fetched prompts, then add any new ones from the store
        const prevPrompts = prev.prompts || [];
        const storePrompts = storeSession.prompts || [];
        const prevIds = new Set(prevPrompts.map((p) => p.id));
        const newPrompts = storePrompts.filter((p) => !prevIds.has(p.id));
        // Also update any existing prompts with new data (e.g., response field)
        const updatedPrevPrompts = prevPrompts.map((p) => {
          const storeVersion = storePrompts.find((sp) => sp.id === p.id);
          return storeVersion ? { ...p, ...storeVersion } : p;
        });
        const mergedPrompts = [...updatedPrevPrompts, ...newPrompts];

        return {
          ...prev,
          status: storeSession.status,
          endTime: storeSession.endTime,
          promptCount: storeSession.promptCount ?? prev.promptCount,
          prompts: mergedPrompts,
        };
      });
    }
  }, [storeSession, session?.id]);

  // Live duration timer
  useEffect(() => {
    if (!session) return;

    setDuration(formatDuration(session.startTime, session.endTime));

    if (session.status !== "active") return;

    const interval = setInterval(() => {
      setDuration(formatDuration(session.startTime, session.endTime));
    }, 1000);

    return () => clearInterval(interval);
  }, [session?.startTime, session?.endTime, session?.status]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <main className="page-wrap max-w-6xl">
          <div className="animate-fade-in space-y-4">
            <div className="h-8 w-20 rounded-lg bg-zinc-200 shimmer dark:bg-zinc-800/50" />
            <div className="panel-surface h-56 shimmer" />
            <div className="panel-surface h-40 shimmer" />
          </div>
        </main>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen">
        <main className="page-wrap max-w-6xl">
          <div className="panel-surface animate-fade-in py-20 text-center">
            <h2 className="mb-3 text-lg font-medium text-zinc-600 dark:text-zinc-400">
              Session not found
            </h2>
            <button
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 transition-colors px-4 py-2 rounded-lg border border-zinc-300 hover:border-zinc-400 dark:text-zinc-500 dark:hover:text-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to dashboard
            </button>
          </div>
        </main>
      </div>
    );
  }

  const metadataItems = [
    {
      icon: Hash,
      label: "Session ID",
      value: session.id.startsWith("codex:") ? session.id.replace("codex:", "").slice(0, 12) : session.id.slice(0, 12),
      mono: true,
    },
    {
      icon: MessageSquare,
      label: "CLI Type",
      value: session.cliType === "codex" ? "Codex CLI" : "Claude Code",
    },
    {
      icon: FolderOpen,
      label: "Directory",
      value: session.cwd,
      mono: true,
      truncate: true,
    },
    {
      icon: Clock,
      label: "Duration",
      value: duration,
      tabular: true,
    },
    {
      icon: MessageSquare,
      label: "Prompts",
      value: String(session.prompts?.length || session.promptCount || 0),
      tabular: true,
    },
    {
      icon: CalendarDays,
      label: "Started",
      value: formatTimestamp(session.startTime),
    },
    ...(session.endTime
      ? [
          {
            icon: CalendarCheck,
            label: "Ended",
            value: formatTimestamp(session.endTime),
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen">
      <main className="page-wrap max-w-6xl">
        <button
          onClick={() => router.back()}
          className="group mb-8 inline-flex items-center gap-1.5 text-sm text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-300"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>

        <section className="panel-surface mesh-glow relative overflow-hidden p-6 lg:p-8">
          <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="animate-fade-in">
              <div className="section-kicker">Session Detail</div>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.07em] text-zinc-950 dark:text-zinc-50 sm:text-5xl">
                {session.projectName}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                Follow the live prompt stream, understand where this agent is running, and check whether the execution state still matches what the project needs.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <CliTypeBadge cliType={session.cliType} />
                <StatusBadge status={session.status} />
                <span className="rounded-full border border-zinc-200/80 bg-white/80 px-3 py-1.5 text-xs font-mono text-zinc-500 dark:border-zinc-800/80 dark:bg-zinc-950/70 dark:text-zinc-500">
                  {session.id}
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {metadataItems.map((item) => (
                <div key={item.label} className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                  <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-500">
                    <item.icon className="h-3.5 w-3.5" />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em]">{item.label}</p>
                  </div>
                  <p
                    className={`mt-3 text-sm leading-6 text-zinc-900 dark:text-zinc-200 ${item.mono ? "font-mono" : ""} ${item.tabular ? "tabular-nums" : ""} ${item.truncate ? "truncate" : ""}`}
                    title={item.truncate ? item.value : undefined}
                  >
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10 animate-slide-up" style={{ animationDelay: "100ms" }}>
          <div className="mb-5">
            <div className="section-kicker">Conversation</div>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.06em] text-zinc-950 dark:text-zinc-50">
              Prompt timeline
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Ordered from newest to oldest so you can read recent context first and still scroll back through the entire exchange.
            </p>
          </div>
          <PromptTimeline prompts={session.prompts || []} />
        </section>
      </main>
    </div>
  );
}
