"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWebSocket } from "@/hooks/use-websocket";
import { useSessionsStore } from "@/stores/sessions";
import { Header } from "@/components/header";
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
        <Header />
        <main className="max-w-5xl mx-auto px-6 py-10">
          <div className="animate-fade-in space-y-4">
            <div className="h-8 w-20 rounded-lg bg-zinc-200 shimmer dark:bg-zinc-800/50" />
            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 h-48 shimmer dark:border-zinc-800/60 dark:bg-zinc-900/30" />
            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 h-32 shimmer dark:border-zinc-800/60 dark:bg-zinc-900/30" />
          </div>
        </main>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-5xl mx-auto px-6 py-10">
          <div className="text-center py-20 animate-fade-in">
            <h2 className="text-lg font-medium text-zinc-600 dark:text-zinc-400 mb-3">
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
      <Header />
      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900 transition-colors mb-8 group dark:text-zinc-500 dark:hover:text-zinc-300"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>

        {/* Session header */}
        <div className="flex items-center gap-4 mb-6 animate-fade-in">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {session.projectName}
          </h1>
          <CliTypeBadge cliType={session.cliType} />
          <StatusBadge status={session.status} />
        </div>

        {/* Session metadata grid */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 mb-10 animate-slide-up shadow-sm dark:border-zinc-800/70 dark:bg-zinc-900/40 dark:shadow-none">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {metadataItems.map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <div className="mt-0.5 p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/60">
                  <item.icon className="w-3.5 h-3.5 text-zinc-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-zinc-600 mb-0.5 dark:text-zinc-500">{item.label}</p>
                  <p
                    className={`text-sm text-zinc-900 dark:text-zinc-200 ${item.mono ? "font-mono" : ""} ${item.tabular ? "tabular-nums" : ""} ${item.truncate ? "truncate" : ""}`}
                    title={item.truncate ? item.value : undefined}
                  >
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prompt timeline */}
        <div className="animate-slide-up" style={{ animationDelay: "100ms" }}>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
            Prompt Timeline
          </h2>
          <PromptTimeline prompts={session.prompts || []} />
        </div>
      </main>
    </div>
  );
}
