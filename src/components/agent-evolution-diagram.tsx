"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface EvolutionNode {
  id: string;
  name: string;
  role: string;
  responsibilities: string[];
  accent: string;
  border: string;
  background: string;
  dot: string;
}

const evolutionNodes: EvolutionNode[] = [
  {
    id: "resolved",
    name: "Resolved Mistakes",
    role: "Raw learning signal",
    responsibilities: [
      "Reviewer and tester findings get resolved in the product workflow",
      "Resolved mistakes become candidates for reusable lessons",
    ],
    accent: "text-rose-600 dark:text-rose-400",
    border: "border-rose-500/35",
    background: "bg-rose-50 dark:bg-rose-500/5",
    dot: "bg-rose-500",
  },
  {
    id: "log-lessons",
    name: "Log Lessons",
    role: "Lesson logger",
    responsibilities: [
      "Pulls unapplied lessons from the dashboard API",
      "Logs agent-specific and global lessons into ~/Agents/lessons",
    ],
    accent: "text-sky-600 dark:text-sky-400",
    border: "border-sky-500/35",
    background: "bg-sky-50 dark:bg-sky-500/5",
    dot: "bg-sky-500",
  },
  {
    id: "source",
    name: "~/Agents",
    role: "Shared source of truth",
    responsibilities: [
      "Stores AGENTS.md and the shared agent definitions",
      "Holds lessons files that evolve agent behavior over time",
    ],
    accent: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/35",
    background: "bg-emerald-50 dark:bg-emerald-500/5",
    dot: "bg-emerald-500",
  },
  {
    id: "sync",
    name: "sync_agents.py",
    role: "Platform sync",
    responsibilities: [
      "Renders platform-specific wrappers from the shared source files",
      "Pushes the latest definitions into Claude, Codex, and Gemini targets",
    ],
    accent: "text-amber-600 dark:text-amber-400",
    border: "border-amber-500/35",
    background: "bg-amber-50 dark:bg-amber-500/5",
    dot: "bg-amber-500",
  },
  {
    id: "targets",
    name: "Platform Outputs",
    role: "Installed runtime definitions",
    responsibilities: [
      "Claude: ~/.claude/CLAUDE.md and ~/.claude/agents/*.md",
      "Codex: ~/AGENTS.md and ~/.codex/agents/*.md",
      "Gemini: ~/GEMINI.md and ~/.gemini/skills/*/SKILL.md",
    ],
    accent: "text-violet-600 dark:text-violet-400",
    border: "border-violet-500/35",
    background: "bg-violet-50 dark:bg-violet-500/5",
    dot: "bg-violet-500",
  },
];

function EvolutionCard({
  node,
  expanded,
  onToggle,
}: {
  node: EvolutionNode;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "w-full text-left rounded-2xl border p-4 transition-all duration-200 hover:shadow-lg",
        node.border,
        node.background,
        expanded && "ring-1 ring-zinc-700/40"
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn("w-2.5 h-2.5 rounded-full ring-2 ring-white/70 dark:ring-zinc-950", node.dot)} />
        <div>
          <h3 className={cn("font-semibold text-sm", node.accent)}>{node.name}</h3>
          <p className="text-xs text-zinc-500 mt-0.5 dark:text-zinc-500">{node.role}</p>
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden transition-all duration-200",
          expanded ? "max-h-56 opacity-100 mt-3" : "max-h-0 opacity-0"
        )}
      >
        <ul className="space-y-2 ml-5">
          {node.responsibilities.map((item) => (
            <li key={item} className="text-xs text-zinc-600 dark:text-zinc-400">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </button>
  );
}

function Connector() {
  return (
    <div className="flex justify-center py-1.5">
      <div className="flex flex-col items-center">
        <div className="w-px h-7 bg-zinc-200 dark:bg-zinc-700" />
        <svg width="10" height="8" viewBox="0 0 10 8" className="text-zinc-400 dark:text-zinc-500">
          <path d="M5 8L0 0h10z" fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}

export function AgentEvolutionDiagram() {
  const [expandedId, setExpandedId] = useState<string | null>("source");

  return (
    <section className="rounded-[28px] border border-zinc-200/80 bg-gradient-to-br from-white via-zinc-50/40 to-orange-50/30 p-6 shadow-sm dark:border-zinc-800/70 dark:bg-zinc-900/30 dark:from-zinc-900/40 dark:via-zinc-900/25 dark:to-zinc-950/20 dark:shadow-none">
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-zinc-900 mb-1 dark:text-zinc-100">
          Agent Evolution Workflow
        </h2>
        <p className="text-sm text-zinc-600 font-light dark:text-zinc-500">
          How lessons from completed work are logged into the shared `~/Agents` source and synced to each CLI runtime
        </p>
      </div>

      <div className="max-w-3xl mx-auto">
        {evolutionNodes.map((node, index) => (
          <div key={node.id}>
            <EvolutionCard
              node={node}
              expanded={expandedId === node.id}
              onToggle={() =>
                setExpandedId((current) => (current === node.id ? null : node.id))
              }
            />
            {index < evolutionNodes.length - 1 && <Connector />}
          </div>
        ))}
      </div>
    </section>
  );
}
