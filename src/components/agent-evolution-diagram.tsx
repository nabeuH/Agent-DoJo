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
    accent: "text-zinc-900 dark:text-zinc-100",
    border: "border-zinc-300 dark:border-zinc-800/80",
    background: "bg-white dark:!bg-zinc-950/90",
    dot: "bg-zinc-500",
  },
  {
    id: "log-lessons",
    name: "Log Lessons",
    role: "Lesson logger",
    responsibilities: [
      "Pulls unapplied lessons from the dashboard API",
      "Logs agent-specific and global lessons into ~/Agents/lessons",
    ],
    accent: "text-emerald-600 dark:text-emerald-300",
    border: "border-emerald-500/30 dark:border-emerald-500/20",
    background: "bg-emerald-50/70 dark:!bg-zinc-950/90",
    dot: "bg-emerald-400",
  },
  {
    id: "source",
    name: "~/Agents",
    role: "Shared source of truth",
    responsibilities: [
      "Stores AGENTS.md and the shared agent definitions",
      "Holds lessons files that evolve agent behavior over time",
    ],
    accent: "text-zinc-900 dark:text-zinc-100",
    border: "border-zinc-300 dark:border-zinc-800/80",
    background: "bg-white dark:!bg-zinc-950/90",
    dot: "bg-zinc-500",
  },
  {
    id: "sync",
    name: "sync_agents.py",
    role: "Platform sync",
    responsibilities: [
      "Renders platform-specific wrappers from the shared source files",
      "Pushes the latest definitions into Claude, Codex, and Gemini targets",
    ],
    accent: "text-zinc-900 dark:text-zinc-100",
    border: "border-zinc-300 dark:border-zinc-800/80",
    background: "bg-white dark:!bg-zinc-950/90",
    dot: "bg-zinc-500",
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
    accent: "text-zinc-900 dark:text-zinc-100",
    border: "border-zinc-300 dark:border-zinc-800/80",
    background: "bg-white dark:!bg-zinc-950/90",
    dot: "bg-zinc-500",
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
        "w-full rounded-[24px] border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-40px_rgba(15,23,42,0.3)]",
        node.border,
        node.background,
        expanded && "ring-1 ring-emerald-500/35"
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn("w-2.5 h-2.5 rounded-full ring-2 ring-white/70 dark:ring-zinc-950", node.dot)} />
        <div>
          <h3 className={cn("text-sm font-semibold uppercase tracking-[0.14em]", node.accent)}>{node.name}</h3>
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
            <li key={item} className="flex items-start gap-2 text-xs leading-6 text-zinc-600 dark:text-zinc-400">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500/70" />
              <span>{item}</span>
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
    <section className="panel-surface p-6 lg:p-8">
      <div className="mb-8">
        <div className="section-kicker">Feedback Loop</div>
        <h2 className="mb-1 mt-3 text-3xl font-semibold tracking-[-0.05em] text-zinc-900 dark:text-zinc-100">
          Agent Evolution Workflow
        </h2>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-500">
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
