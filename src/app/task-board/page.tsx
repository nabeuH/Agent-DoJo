"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  taskBoardColumns,
  type TaskBoardCardSeed,
  type TaskBoardStatus,
} from "@/lib/projects";
import { cn } from "@/lib/utils";
import { GripVertical, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";

type TaskCard = TaskBoardCardSeed;

type DraftCard = {
  id?: string;
  title: string;
  projectName: string;
  projectSlug: string;
  description: string;
  priority: TaskCard["priority"];
  status: TaskBoardStatus;
  tags: string;
};

const priorityStyles: Record<TaskCard["priority"], string> = {
  Low: "border border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  Medium: "border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  High: "border border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

const columnGlow: Record<TaskBoardStatus, string> = {
  backlog: "from-zinc-500/10 via-zinc-500/5",
  "in-progress": "from-amber-500/12 via-amber-500/5",
  "on-hold": "from-rose-500/12 via-rose-500/5",
  testing: "from-violet-500/12 via-violet-500/5",
  done: "from-emerald-500/12 via-emerald-500/5",
};

function makeDraft(status: TaskBoardStatus): DraftCard {
  return {
    title: "",
    projectName: "",
    projectSlug: "",
    description: "",
    priority: "Medium",
    status,
    tags: "",
  };
}

function slugifyProject(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function TaskBoardPage() {
  const [cards, setCards] = useState<TaskCard[]>([]);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<DraftCard>(makeDraft("backlog"));
  const [dragOver, setDragOver] = useState<{ status: TaskBoardStatus; beforeId?: string } | null>(null);

  useEffect(() => {
    void fetch("/api/task-board", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setCards(data as TaskCard[]));
  }, []);

  const groupedCards = useMemo(() => {
    return taskBoardColumns.map((column) => ({
      ...column,
      cards: cards.filter((card) => card.status === column.key),
    }));
  }, [cards]);

  const openNewCard = (status: TaskBoardStatus) => {
    setDraft(makeDraft(status));
    setEditorOpen(true);
  };

  const openEditCard = (card: TaskCard) => {
    setDraft({
      id: card.id,
      title: card.title,
      projectName: card.projectName,
      projectSlug: card.projectSlug,
      description: card.description,
      priority: card.priority,
      status: card.status,
      tags: card.tags.join(", "),
    });
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setDraft(makeDraft("backlog"));
  };

  const saveCard = async () => {
    if (!draft.title.trim()) return;

    const nextCard: TaskCard = {
      id: draft.id ?? `task-${Date.now()}`,
      title: draft.title.trim(),
      projectName: draft.projectName.trim() || "Untitled Project",
      projectSlug: draft.projectSlug.trim() || slugifyProject(draft.projectName || "untitled-project"),
      description: draft.description.trim(),
      priority: draft.priority,
      status: draft.status,
      tags: draft.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    const res = await fetch("/api/task-board", {
      method: draft.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nextCard),
    });
    if (res.ok) {
      const savedCard = (await res.json()) as TaskCard;
      setCards((current) => {
        if (draft.id) {
          return current.map((card) => (card.id === draft.id ? savedCard : card));
        }
        return [...current, savedCard];
      });
    }
    closeEditor();
  };

  const deleteCard = async () => {
    if (!draft.id) return;
    await fetch(`/api/task-board?id=${draft.id}`, { method: "DELETE" });
    setCards((current) => current.filter((card) => card.id !== draft.id));
    closeEditor();
  };

  const moveCard = async (cardId: string, status: TaskBoardStatus, beforeId?: string) => {
    setCards((current) => {
      const moving = current.find((card) => card.id === cardId);
      if (!moving) return current;

      const remaining = current.filter((card) => card.id !== cardId);
      const updated = { ...moving, status };
      const insertIndex = beforeId
        ? remaining.findIndex((card) => card.id === beforeId)
        : (() => {
            const indexes = remaining
              .map((card, index) => (card.status === status ? index : -1))
              .filter((index) => index >= 0);
            return indexes.length ? indexes[indexes.length - 1] + 1 : remaining.length;
          })();

      const next = [...remaining];
      next.splice(insertIndex, 0, updated);
      void fetch("/api/task-board", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cards: next.map((card, index) => ({
            id: card.id,
            status: card.status,
            sortOrder: index,
          })),
        }),
      });
      return next;
    });
  };

  const handleDrop = (status: TaskBoardStatus, beforeId?: string) => {
    if (!activeDragId) return;
    void moveCard(activeDragId, status, beforeId);
    setActiveDragId(null);
    setDragOver(null);
  };

  const resetBoard = async () => {
    const res = await fetch("/api/task-board?reset=1", { method: "DELETE" });
    if (res.ok) {
      setCards((await res.json()) as TaskCard[]);
    }
  };

  return (
    <div className="min-h-screen">
      <main className="page-wrap max-w-[1520px]">
        <section className="panel-surface mesh-glow relative overflow-hidden p-6 lg:p-8">
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="section-kicker">Task Board</div>
              <h1 className="mt-4 text-3xl font-semibold tracking-[-0.06em] text-zinc-950 dark:text-zinc-50 sm:text-5xl">
                Sprint planning across your projects
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                Trello-style board for planning work. Drag cards between backlog, in progress, on hold,
                testing, and done. Click any card to edit it.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openNewCard("backlog")}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500"
              >
                <Plus className="h-4 w-4" />
                Add card
              </button>
              <button
                type="button"
                onClick={resetBoard}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-white/80 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800/70 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-4 w-4" />
                Reset board
              </button>
            </div>
          </div>
        </section>

        <div className="mt-8 overflow-x-auto pb-4">
          <div className="grid min-w-[1420px] grid-cols-5 gap-4">
            {groupedCards.map((column) => (
              <section
                key={column.key}
                data-testid={`task-column-${column.key}`}
                className={cn(
                  "rounded-[28px] border border-zinc-200/80 bg-white/88 shadow-[0_25px_80px_-50px_rgba(15,23,42,0.3)] backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/78 dark:shadow-[0_24px_80px_-50px_rgba(0,0,0,0.85)]",
                  dragOver?.status === column.key && !dragOver.beforeId && "border-emerald-400/70 dark:border-emerald-400/60"
                )}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver({ status: column.key });
                }}
                onDrop={() => handleDrop(column.key)}
              >
                <div className={cn("rounded-t-[28px] bg-gradient-to-b to-transparent px-4 pb-3 pt-4", columnGlow[column.key])}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className={`h-3 w-3 rounded-full ${column.accent}`} />
                      <div>
                        <h2 className="text-[1.1rem] font-semibold tracking-[-0.03em] text-zinc-950 dark:text-zinc-50">{column.label}</h2>
                        <p className="text-xs uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-500">
                          {column.cards.length} cards
                        </p>
                      </div>
                    </div>
                    <button type="button" className="rounded-lg px-2 py-1 text-zinc-400 dark:text-zinc-500">
                      ...
                    </button>
                  </div>
                </div>

                <div className="space-y-3 px-3 pb-3">
                  {column.cards.map((card) => (
                    <div key={card.id}>
                      <div
                        className={cn(
                          "mb-2 h-2 rounded-full border border-dashed border-transparent transition",
                          dragOver?.beforeId === card.id && dragOver.status === column.key && "border-emerald-400/70 bg-emerald-400/10"
                        )}
                        onDragOver={(event) => {
                          event.preventDefault();
                          setDragOver({ status: column.key, beforeId: card.id });
                        }}
                        onDrop={() => handleDrop(column.key, card.id)}
                      />

                      <article
                        draggable
                        data-testid={`task-card-${card.id}`}
                        onDragStart={() => setActiveDragId(card.id)}
                        onDragEnd={() => {
                          setActiveDragId(null);
                          setDragOver(null);
                        }}
                        className={cn(
                          "cursor-grab rounded-[18px] border border-zinc-200/70 bg-zinc-50/95 p-4 text-zinc-950 transition hover:border-zinc-300 hover:bg-white dark:border-zinc-800/70 dark:bg-zinc-900/90 dark:text-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900",
                          activeDragId === card.id && "opacity-60"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-2">
                            <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-300">
                                {card.projectName}
                              </p>
                              <button
                                type="button"
                                onClick={() => openEditCard(card)}
                                className="mt-2 text-left text-[1.1rem] font-medium leading-6 text-zinc-950 dark:text-zinc-50"
                              >
                                {card.title}
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => openEditCard(card)}
                            className="rounded-lg border border-zinc-200/70 bg-white/80 p-2 text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800/70 dark:bg-zinc-950/80 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
                            aria-label={`Edit ${card.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {card.description && (
                          <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                            {card.description}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span className={cn("rounded-full border px-2.5 py-1 text-xs font-medium", priorityStyles[card.priority])}>
                            {card.priority}
                          </span>
                          {card.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-zinc-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800/70 dark:bg-zinc-950/80 dark:text-zinc-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-zinc-200/80 pt-3 text-xs uppercase tracking-[0.18em] text-zinc-500 dark:border-zinc-800/70 dark:text-zinc-500">
                          <span>{column.label}</span>
                          <Link href={`/projects/${card.projectSlug}`} className="text-emerald-600 hover:text-emerald-500 dark:text-emerald-300 dark:hover:text-emerald-200">
                            Open project
                          </Link>
                        </div>
                      </article>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => openNewCard(column.key)}
                    data-testid={`add-card-${column.key}`}
                    className="flex w-full items-center gap-2 rounded-[16px] border border-dashed border-zinc-300/80 px-4 py-3 text-left text-sm font-medium text-zinc-600 transition hover:border-zinc-400 hover:bg-zinc-100/80 dark:border-zinc-800/80 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/70"
                  >
                    <Plus className="h-4 w-4" />
                    Add a card
                  </button>
                  <div
                    data-testid={`dropzone-${column.key}`}
                    className={cn(
                      "h-3 rounded-full border border-dashed border-transparent transition",
                      dragOver?.status === column.key && !dragOver.beforeId && "border-emerald-400/70 bg-emerald-400/10"
                    )}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragOver({ status: column.key });
                    }}
                    onDrop={() => handleDrop(column.key)}
                  />
                </div>
              </section>
            ))}
          </div>
        </div>

        {editorOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-6 backdrop-blur-sm">
            <div className="w-full max-w-2xl overflow-hidden rounded-[28px] border border-zinc-200/80 bg-white shadow-[0_40px_120px_-40px_rgba(15,23,42,0.35)] dark:border-zinc-800/80 dark:bg-zinc-950 dark:shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
              <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 px-6 py-5 dark:border-zinc-800/80">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.26em] text-emerald-600 dark:text-emerald-300">
                    Card Editor
                  </div>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {draft.id ? "Edit card" : "Add card"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeEditor}
                  className="rounded-xl border border-zinc-200/80 p-2 text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800/80 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[70vh] overflow-y-auto px-6 py-6">
                <div className="space-y-5">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">Title</span>
                    <input
                      value={draft.title}
                      onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                      className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-500/60 dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-emerald-400/60"
                      placeholder="New task title"
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">Project</span>
                      <input
                        value={draft.projectName}
                        onChange={(event) => setDraft((current) => ({ ...current, projectName: event.target.value }))}
                        className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-500/60 dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-emerald-400/60"
                        placeholder="Agents Dashboard"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">Project slug</span>
                      <input
                        value={draft.projectSlug}
                        onChange={(event) => setDraft((current) => ({ ...current, projectSlug: event.target.value }))}
                        className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-500/60 dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-emerald-400/60"
                        placeholder="agents-dashboard"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">Status</span>
                      <select
                        value={draft.status}
                        onChange={(event) =>
                          setDraft((current) => ({ ...current, status: event.target.value as TaskBoardStatus }))
                        }
                        className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-500/60 dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-emerald-400/60"
                      >
                        {taskBoardColumns.map((column) => (
                          <option key={column.key} value={column.key}>
                            {column.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">Priority</span>
                      <select
                        value={draft.priority}
                        onChange={(event) =>
                          setDraft((current) => ({ ...current, priority: event.target.value as TaskCard["priority"] }))
                        }
                        className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-500/60 dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-emerald-400/60"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">Description</span>
                    <textarea
                      value={draft.description}
                      onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
                      rows={5}
                      className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-500/60 dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-emerald-400/60"
                      placeholder="Describe the task, bug, or implementation idea."
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">Tags</span>
                    <input
                      value={draft.tags}
                      onChange={(event) => setDraft((current) => ({ ...current, tags: event.target.value }))}
                      className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-500/60 dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-emerald-400/60"
                      placeholder="UI, polish, websocket"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-zinc-200/80 px-6 py-5 dark:border-zinc-800/80">
                <div>
                  {draft.id && (
                    <button
                      type="button"
                      onClick={deleteCard}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={closeEditor}
                    className="rounded-xl border border-zinc-200/80 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800/80 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveCard}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500"
                  >
                    Save card
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
