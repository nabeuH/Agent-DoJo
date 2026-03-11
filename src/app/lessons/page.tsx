"use client";

import { useEffect, useState, useCallback } from "react";
import { useLessonsStore } from "@/stores/mistakes";
import { useWebSocket } from "@/hooks/use-websocket";
import { cn, formatDateTime } from "@/lib/utils";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Plus,
  X,
  BarChart3,
  AlertCircle,
  ShieldAlert,
  ShieldX,
  Shield,
  MessageSquare,
  Loader2,
  Trash2,
} from "lucide-react";

const AGENTS = ["orchestrator", "architect", "backend", "frontend", "reviewer", "tester"];
const CATEGORIES = ["bug", "style", "architecture", "performance", "security"];
const SEVERITIES = ["low", "medium", "high", "critical"];

const severityColors: Record<string, string> = {
  low: "bg-zinc-100 text-zinc-700 border border-zinc-200 dark:bg-zinc-800/60 dark:text-zinc-300 dark:border-zinc-700/50",
  medium: "bg-yellow-50 text-yellow-700 border border-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-300 dark:border-yellow-500/20",
  high: "bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/20",
  critical: "bg-red-50 text-red-700 border border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/20",
};

const severityIcons: Record<string, typeof Shield> = {
  low: Shield,
  medium: AlertCircle,
  high: ShieldAlert,
  critical: ShieldX,
};

export default function LessonsPage() {
  const { lessons, stats, loading, fetchLessons, deleteLesson, updateLessonState } = useLessonsStore();
  useWebSocket();

  const [filters, setFilters] = useState({
    agent: "",
    category: "",
    severity: "",
  });
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    agent: "backend",
    category: "bug",
    severity: "medium",
    description: "",
    lesson: "",
    prompt: "",
    response: "",
    sessionId: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadLessons = useCallback(() => {
    const activeFilters: Record<string, string> = {};
    if (filters.agent) activeFilters.agent = filters.agent;
    if (filters.category) activeFilters.category = filters.category;
    if (filters.severity) activeFilters.severity = filters.severity;
    fetchLessons(Object.keys(activeFilters).length > 0 ? activeFilters : undefined);
  }, [filters, fetchLessons]);

  useEffect(() => {
    loadLessons();
  }, [loadLessons]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.lesson) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agent: formData.agent,
          category: formData.category,
          severity: formData.severity,
          description: formData.description,
          lesson: formData.lesson,
          prompt: formData.prompt || undefined,
          response: formData.response || undefined,
          sessionId: formData.sessionId || undefined,
        }),
      });
      if (res.ok) {
        setFormData({
          agent: "backend",
          category: "bug",
          severity: "medium",
          description: "",
          lesson: "",
          prompt: "",
          response: "",
          sessionId: "",
        });
        setShowForm(false);
        loadLessons();
      }
    } catch (error) {
      console.error("Failed to add lesson:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLesson = async (lessonId: number) => {
    setDeletingId(lessonId);
    const deleted = await deleteLesson(lessonId);

    if (deleted) {
      setExpandedId((current) => (current === lessonId ? null : current));
    }

    setDeletingId((current) => (current === lessonId ? null : current));
  };

  const summaryStats = stats ?? {
    total: lessons.length,
    bySeverity: lessons.reduce<Record<string, number>>((acc, lesson) => {
      acc[lesson.severity] = (acc[lesson.severity] || 0) + 1;
      return acc;
    }, {}),
  };

  return (
    <div className="min-h-screen">
      <main className="page-wrap">
        <section className="panel-surface mesh-glow relative overflow-hidden p-6 lg:p-8">
          <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div className="max-w-3xl">
              <div className="section-kicker">Learnings</div>
              <h1 className="display-title mt-4 text-zinc-950 dark:text-zinc-50">
                Learnings
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-600 dark:text-zinc-400">
                Track mistakes and lessons learned across agents. Preserve the signal from failed
                runs, review findings, and implementation misses before they repeat.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[24px] border border-zinc-200/80 bg-white/88 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                <div className="text-[11px] font-semibold uppercase tracking-[0.26em] text-zinc-500">
                  Logged lessons
                </div>
                <div className="mt-4 text-4xl font-semibold tracking-[-0.08em] text-zinc-950 dark:text-zinc-50">
                  {summaryStats.total}
                </div>
                <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  A structured memory for bugs, regressions, and review patterns.
                </p>
              </div>
              <div className="rounded-[24px] border border-zinc-200/80 bg-white/88 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                <div className="text-[11px] font-semibold uppercase tracking-[0.26em] text-zinc-500">
                  Use this page
                </div>
                <p className="mt-4 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                  Log what failed, what changed, and what should become default behavior across the team.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400"
                >
                  <Plus className="h-4 w-4" />
                  Log Lesson
                </button>
              </div>
            </div>
          </div>
        </section>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-6 backdrop-blur-sm">
            <div className="w-full max-w-4xl overflow-hidden rounded-[30px] border border-zinc-200/80 bg-white shadow-[0_40px_120px_-40px_rgba(15,23,42,0.35)] dark:border-zinc-800/80 dark:bg-zinc-950 dark:shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)]">
              <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 px-6 py-5 dark:border-zinc-800/80">
                <div>
                  <div className="section-kicker">New Entry</div>
                  <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-zinc-900 dark:text-zinc-100">
                    Log a New Lesson
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-zinc-200/80 p-2 text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800/80 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[78vh] overflow-y-auto px-6 py-6">
                <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1.5 uppercase tracking-wider dark:text-zinc-400">Agent</label>
                  <select
                    value={formData.agent}
                    onChange={(e) => setFormData((prev) => ({ ...prev, agent: e.target.value }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-zinc-400 transition-all dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 dark:focus:border-zinc-600"
                  >
                    {AGENTS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1.5 uppercase tracking-wider dark:text-zinc-400">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-zinc-400 transition-all dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 dark:focus:border-zinc-600"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1.5 uppercase tracking-wider dark:text-zinc-400">Severity</label>
                  <select
                    value={formData.severity}
                    onChange={(e) => setFormData((prev) => ({ ...prev, severity: e.target.value }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-zinc-400 transition-all dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 dark:focus:border-zinc-600"
                  >
                    {SEVERITIES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5 uppercase tracking-wider dark:text-zinc-400">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="What went wrong..."
                  rows={3}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-zinc-400 transition-all resize-none dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 dark:placeholder-zinc-600 dark:focus:border-zinc-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5 uppercase tracking-wider dark:text-zinc-400">Lesson Learned</label>
                <textarea
                  value={formData.lesson}
                  onChange={(e) => setFormData((prev) => ({ ...prev, lesson: e.target.value }))}
                  placeholder="What should be done differently..."
                  rows={3}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-zinc-400 transition-all resize-none dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 dark:placeholder-zinc-600 dark:focus:border-zinc-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5 uppercase tracking-wider dark:text-zinc-400">Prompt (optional)</label>
                <textarea
                  value={formData.prompt}
                  onChange={(e) => setFormData((prev) => ({ ...prev, prompt: e.target.value }))}
                  placeholder="The prompt that led to the mistake..."
                  rows={3}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-zinc-400 transition-all resize-none font-mono text-xs dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 dark:placeholder-zinc-600 dark:focus:border-zinc-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5 uppercase tracking-wider dark:text-zinc-400">Response (optional)</label>
                <textarea
                  value={formData.response}
                  onChange={(e) => setFormData((prev) => ({ ...prev, response: e.target.value }))}
                  placeholder="The response that was incorrect..."
                  rows={3}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-zinc-400 transition-all resize-none font-mono text-xs dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 dark:placeholder-zinc-600 dark:focus:border-zinc-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5 uppercase tracking-wider dark:text-zinc-400">Session ID (optional)</label>
                <input
                  type="text"
                  value={formData.sessionId}
                  onChange={(e) => setFormData((prev) => ({ ...prev, sessionId: e.target.value }))}
                  placeholder="Link to a session..."
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-zinc-400 transition-all dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 dark:placeholder-zinc-600 dark:focus:border-zinc-600"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-zinc-200/80 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800/80 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !formData.description || !formData.lesson}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium text-white transition-all duration-200 shadow-md shadow-emerald-500/20 dark:shadow-emerald-900/20"
                >
                  {submitting ? "Saving..." : "Save Lesson"}
                </button>
              </div>
            </form>
              </div>
            </div>
          </div>
        )}

        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6 stagger-children">
            <div className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 opacity-0 animate-slide-up dark:border-zinc-800/70 dark:bg-zinc-900/50">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="w-4 h-4 text-zinc-500 dark:text-zinc-500" />
                <p className="text-xs text-zinc-600 uppercase tracking-wider font-medium dark:text-zinc-500">Total</p>
              </div>
              <p className="text-2xl font-bold text-zinc-900 tabular-nums dark:text-zinc-100">{summaryStats.total}</p>
            </div>
            <div className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 opacity-0 animate-slide-up dark:border-zinc-800/70 dark:bg-zinc-900/50">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-zinc-500 dark:text-zinc-500" />
                <p className="text-xs text-zinc-600 uppercase tracking-wider font-medium dark:text-zinc-500">Logged</p>
              </div>
              <p className="text-2xl font-bold text-zinc-900 tabular-nums dark:text-zinc-100">{summaryStats.total}</p>
            </div>
            {SEVERITIES.map((sev) => {
              const SevIcon = severityIcons[sev];
              return (
                <div key={sev} className="rounded-[22px] border border-zinc-200/80 bg-white/88 p-4 opacity-0 animate-slide-up dark:border-zinc-800/70 dark:bg-zinc-900/50">
                  <div className="flex items-center gap-2 mb-2">
                    <SevIcon className={cn("w-4 h-4", {
                      "text-zinc-500 dark:text-zinc-500": sev === "low",
                      "text-yellow-600 dark:text-yellow-500": sev === "medium",
                      "text-orange-600 dark:text-orange-500": sev === "high",
                      "text-red-600 dark:text-red-500": sev === "critical",
                    })} />
                    <p className="text-xs text-zinc-600 uppercase tracking-wider font-medium dark:text-zinc-500">{sev}</p>
                  </div>
                  <p className="text-2xl font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
                    {summaryStats.bySeverity[sev] || 0}
                  </p>
                </div>
              );
            })}
          </div>

        <section className="panel-surface mt-8 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="section-kicker">Filter Stack</div>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-zinc-950 dark:text-zinc-50">
                Narrow the lesson stream
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {[
                { key: "agent", label: "All Agents", options: AGENTS },
                { key: "category", label: "All Categories", options: CATEGORIES },
                { key: "severity", label: "All Severities", options: SEVERITIES },
              ].map(({ key, label, options }) => (
                <select
                  key={key}
                  value={filters[key as keyof typeof filters]}
                  onChange={(e) => handleFilterChange(key, e.target.value)}
                  className="rounded-xl border border-zinc-300/80 bg-white px-4 py-3 text-sm text-zinc-800 transition-all focus:border-emerald-500/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 dark:border-zinc-800/80 dark:bg-zinc-900/70 dark:text-zinc-300 dark:focus:border-zinc-700"
                >
                  <option value="">{label}</option>
                  {options.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              ))}
            </div>
          </div>
        </section>

        {loading ? (
          <div className="mt-8 space-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="panel-surface h-16 shimmer"
              />
            ))}
          </div>
        ) : lessons.length === 0 ? (
          <div className="panel-surface mt-8 py-24 text-center animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-100 border border-zinc-200 mb-5 dark:bg-zinc-900/80 dark:border-zinc-800">
              <CheckCircle2 className="w-7 h-7 text-zinc-500 dark:text-zinc-600" strokeWidth={1.5} />
            </div>
            <h2 className="text-lg font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Nothing logged yet
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-600 max-w-sm mx-auto leading-relaxed">
              Lessons will appear here when logged by agents via the API
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-3 stagger-children">
            {lessons.map((lesson) => {
              const isExpanded = expandedId === lesson.id;

              return (
                <div
                  key={lesson.id}
                  data-lesson-card="true"
                  className="overflow-hidden rounded-[24px] border border-zinc-200/80 bg-white/90 opacity-0 animate-slide-up transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_20px_50px_-40px_rgba(15,23,42,0.3)] dark:border-zinc-800/70 dark:bg-zinc-900/45 dark:hover:border-zinc-700/60"
                >
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : lesson.id)}
                    className="w-full px-5 py-5 text-left transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-800/20"
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <span
                        className={cn(
                          "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium shrink-0",
                          severityColors[lesson.severity] || severityColors.medium
                        )}
                      >
                        {lesson.severity}
                      </span>
                      <span className="text-sm font-medium text-zinc-800 shrink-0 dark:text-zinc-200">
                        {lesson.agent}
                      </span>
                      <span className="text-xs text-zinc-600 px-2 py-0.5 rounded-md bg-zinc-100 shrink-0 dark:bg-zinc-800/50 dark:text-zinc-500">
                        {lesson.category}
                      </span>
                      {(lesson.prompt || lesson.response) && (
                        <span className="inline-flex items-center gap-1 text-xs text-zinc-400 shrink-0">
                          <MessageSquare className="w-3 h-3" />
                          Context
                        </span>
                      )}
                      <span className="flex-1" />
                      <span className="text-xs text-zinc-500 shrink-0 tabular-nums dark:text-zinc-600">
                        {formatDateTime(lesson.timestamp)}
                      </span>
                      <ChevronDown
                        className={cn(
                          "w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-200",
                          isExpanded && "rotate-180"
                        )}
                      />
                    </div>
                    {/* Description */}
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-relaxed">
                      {lesson.description}
                    </p>
                    {/* Lesson */}
                    <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1.5 leading-relaxed">
                      Lesson: {lesson.lesson}
                    </p>
                  </button>

                  {isExpanded && (
                    <div className="space-y-5 border-t border-zinc-100 px-5 pb-5 pt-4 animate-fade-in dark:border-zinc-800/50">
                      <div>
                        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">What went wrong</p>
                        <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{lesson.description}</p>
                      </div>

                      <div>
                        <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Lesson Learned</p>
                        <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{lesson.lesson}</p>
                      </div>

                      {(lesson.prompt || lesson.response) && (
                        <div>
                          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5 font-medium flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5" />
                            Prompt / Response Context
                          </p>
                          <div className="rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/50 overflow-hidden">
                            {lesson.prompt && (
                              <>
                                <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800">
                                  <span className="text-xs text-zinc-500 font-medium">Prompt</span>
                                </div>
                                <pre className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 font-mono whitespace-pre-wrap break-words leading-relaxed max-h-60 overflow-y-auto">
                                  {lesson.prompt}
                                </pre>
                              </>
                            )}
                            {lesson.response && (
                              <>
                                <div className="px-4 py-2 border-t border-zinc-200 dark:border-zinc-800">
                                  <span className="text-xs text-zinc-500 font-medium">Response</span>
                                </div>
                                <pre className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400 font-mono whitespace-pre-wrap break-words leading-relaxed max-h-60 overflow-y-auto">
                                  {lesson.response}
                                </pre>
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-3 text-xs text-zinc-500 flex-wrap">
                        <span className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/50">Agent: {lesson.agent}</span>
                        <span className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/50">Category: {lesson.category}</span>
                        <span className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/50">Severity: {lesson.severity}</span>
                        {lesson.sessionId && (
                          <a
                            href={`/sessions/${lesson.sessionId}`}
                            onClick={(e) => e.stopPropagation()}
                            className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/50 hover:text-zinc-300 hover:underline transition-colors"
                          >
                            Session: {lesson.sessionId}
                          </a>
                        )}
                        <span className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/50">{formatDateTime(lesson.timestamp)}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            void updateLessonState(lesson.id, { resolved: lesson.resolved ? 0 : 1 });
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {lesson.resolved ? "Mark unresolved" : "Mark resolved"}
                        </button>
                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            void updateLessonState(lesson.id, { applied: lesson.applied ? 0 : 1 });
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border border-sky-500/20 bg-sky-500/10 px-4 py-2 text-sm font-medium text-sky-600 transition hover:bg-sky-500/20 dark:text-sky-300"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {lesson.applied ? "Mark unapplied" : "Mark applied"}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleDeleteLesson(lesson.id);
                          }}
                          disabled={deletingId === lesson.id}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed text-red-500 dark:text-red-400 text-sm font-medium transition-all duration-200 border border-red-500/20 hover:border-red-500/30"
                        >
                          {deletingId === lesson.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                          {deletingId === lesson.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs text-zinc-500">
                        <span className="rounded-full border border-zinc-200/80 px-2.5 py-1 dark:border-zinc-800/70">
                          Resolved: {lesson.resolved ? "Yes" : "No"}
                        </span>
                        <span className="rounded-full border border-zinc-200/80 px-2.5 py-1 dark:border-zinc-800/70">
                          Applied: {lesson.applied ? "Yes" : "No"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
