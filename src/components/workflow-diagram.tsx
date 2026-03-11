"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface AgentNode {
  id: string;
  name: string;
  role: string;
  responsibilities: string[];
  colorClass: string;
  borderClass: string;
  bgClass: string;
  dotClass: string;
  hoverGlow: string;
}

const agents: AgentNode[] = [
  {
    id: "user",
    name: "User Request",
    role: "Initiator",
    responsibilities: ["Submits feature request or bug report"],
    colorClass: "text-zinc-800 dark:text-zinc-300",
    borderClass: "border-zinc-200 dark:border-zinc-700/60",
    bgClass: "bg-zinc-50 dark:bg-zinc-800/30",
    dotClass: "bg-zinc-500",
    hoverGlow: "hover:shadow-zinc-500/5",
  },
  {
    id: "orchestrator",
    name: "Orchestrator",
    role: "Coordinator",
    responsibilities: [
      "Evaluates user requests",
      "Routes work to correct agent",
      "Manages task execution order",
      "Supports parallel execution",
      "Moves completed tasks to tasks_done/",
    ],
    colorClass: "text-emerald-600 dark:text-emerald-400",
    borderClass: "border-emerald-500/40",
    bgClass: "bg-emerald-50 dark:bg-emerald-500/5",
    dotClass: "bg-emerald-500",
    hoverGlow: "hover:shadow-emerald-500/10",
  },
  {
    id: "architect",
    name: "Architect",
    role: "System Designer",
    responsibilities: [
      "Architecture decisions",
      "Task planning and breakdown",
      "Does not write implementation code",
    ],
    colorClass: "text-blue-600 dark:text-blue-400",
    borderClass: "border-blue-500/40",
    bgClass: "bg-blue-50 dark:bg-blue-500/5",
    dotClass: "bg-blue-500",
    hoverGlow: "hover:shadow-blue-500/10",
  },
  {
    id: "backend",
    name: "Backend",
    role: "Backend Engineer",
    responsibilities: [
      "Backend logic and APIs",
      "Business logic implementation",
      "Does not redesign architecture",
    ],
    colorClass: "text-amber-600 dark:text-amber-400",
    borderClass: "border-amber-500/40",
    bgClass: "bg-amber-50 dark:bg-amber-500/5",
    dotClass: "bg-amber-500",
    hoverGlow: "hover:shadow-amber-500/10",
  },
  {
    id: "frontend",
    name: "Frontend",
    role: "UI Engineer",
    responsibilities: [
      "UI implementation",
      "Visual behavior",
      "Does not implement backend logic",
    ],
    colorClass: "text-purple-600 dark:text-purple-400",
    borderClass: "border-purple-500/40",
    bgClass: "bg-purple-50 dark:bg-purple-500/5",
    dotClass: "bg-purple-500",
    hoverGlow: "hover:shadow-purple-500/10",
  },
  {
    id: "reviewer",
    name: "Reviewer",
    role: "Quality Gate",
    responsibilities: [
      "Code quality validation",
      "Does not implement features",
    ],
    colorClass: "text-cyan-600 dark:text-cyan-400",
    borderClass: "border-cyan-500/40",
    bgClass: "bg-cyan-50 dark:bg-cyan-500/5",
    dotClass: "bg-cyan-500",
    hoverGlow: "hover:shadow-cyan-500/10",
  },
  {
    id: "tester",
    name: "Tester",
    role: "Verification",
    responsibilities: [
      "Functional verification",
      "Testing coverage",
      "Does not implement features",
    ],
    colorClass: "text-orange-600 dark:text-orange-400",
    borderClass: "border-orange-500/40",
    bgClass: "bg-orange-50 dark:bg-orange-500/5",
    dotClass: "bg-orange-500",
    hoverGlow: "hover:shadow-orange-500/10",
  },
];

function AgentCard({ agent, isExpanded, onToggle }: {
  agent: AgentNode;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "w-full text-left rounded-xl border p-4 transition-all duration-200 hover:shadow-lg",
        agent.borderClass,
        agent.bgClass,
        agent.hoverGlow,
        "cursor-pointer",
        isExpanded && "ring-1 ring-zinc-700/50"
      )}
    >
      <div className="flex items-center gap-3 mb-1.5">
        <span className={cn("w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-zinc-950", agent.dotClass)} />
        <h3 className={cn("font-semibold text-sm", agent.colorClass)}>
          {agent.name}
        </h3>
      </div>
      <p className="text-xs text-zinc-500 ml-[22px] font-light">{agent.role}</p>

      <div
        className={cn(
          "overflow-hidden transition-all duration-250 ml-[22px]",
          isExpanded ? "max-h-40 mt-3 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <ul className="space-y-1.5">
          {agent.responsibilities.map((r, i) => (
            <li key={i} className="text-xs text-zinc-600 flex items-start gap-2 dark:text-zinc-400">
              <span className="text-zinc-400 mt-0.5 shrink-0 dark:text-zinc-600">--</span>
              {r}
            </li>
          ))}
        </ul>
      </div>
    </button>
  );
}

function Arrow({ vertical = false }: { vertical?: boolean }) {
  if (vertical) {
    return (
      <div className="flex justify-center py-1.5">
        <div className="flex flex-col items-center">
          <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700" />
          <svg width="10" height="8" viewBox="0 0 10 8" className="text-zinc-400 dark:text-zinc-500">
            <path d="M5 8L0 0h10z" fill="currentColor" />
          </svg>
        </div>
      </div>
    );
  }
  return (
    <div className="hidden lg:flex items-center px-1.5">
      <div className="h-px w-6 bg-zinc-200 dark:bg-zinc-700" />
      <svg width="8" height="10" viewBox="0 0 8 10" className="text-zinc-400 dark:text-zinc-500">
        <path d="M8 5L0 0v10z" fill="currentColor" />
      </svg>
    </div>
  );
}

export function WorkflowDiagram() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleAgent = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  // Flow: user -> orchestrator -> architect -> [backend, frontend] -> reviewer -> tester -> orchestrator
  const singleNodes = ["user", "orchestrator", "architect"];
  const parallelNodes = ["backend", "frontend"];
  const reviewNodes = ["reviewer", "tester"];

  const getAgent = (id: string) => agents.find((a) => a.id === id)!;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800/70 dark:bg-zinc-900/30 dark:shadow-none">
      <h2 className="text-lg font-semibold text-zinc-900 mb-1 dark:text-zinc-100">Development Workflow</h2>
      <p className="text-sm text-zinc-600 mb-8 font-light dark:text-zinc-500">
        The implementation loop from user request through orchestration, delivery, review, and test
      </p>

      {/* Mobile / Tablet: Vertical layout */}
      <div className="lg:hidden space-y-0">
        {singleNodes.map((id) => (
          <div key={id}>
            <AgentCard
              agent={getAgent(id)}
              isExpanded={expandedId === id}
              onToggle={() => toggleAgent(id)}
            />
            <Arrow vertical />
          </div>
        ))}

        {/* Parallel group */}
        <div className="flex gap-3">
          <div className="flex-1">
            <AgentCard
              agent={getAgent("backend")}
              isExpanded={expandedId === "backend"}
              onToggle={() => toggleAgent("backend")}
            />
          </div>
          <div className="flex-1">
            <AgentCard
              agent={getAgent("frontend")}
              isExpanded={expandedId === "frontend"}
              onToggle={() => toggleAgent("frontend")}
            />
          </div>
        </div>

        <Arrow vertical />

        {reviewNodes.map((id, i) => (
          <div key={id}>
            <AgentCard
              agent={getAgent(id)}
              isExpanded={expandedId === id}
              onToggle={() => toggleAgent(id)}
            />
            {i < reviewNodes.length - 1 && <Arrow vertical />}
          </div>
        ))}

        <Arrow vertical />

        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-center">
          <p className="text-sm font-semibold text-emerald-400">Orchestrator Finalizes</p>
          <p className="text-xs text-zinc-500 mt-1 font-light">
            Task moved to tasks_done/
          </p>
        </div>
      </div>

      {/* Desktop: Horizontal layout */}
      <div className="hidden lg:block">
        {/* Row 1: User -> Orchestrator -> Architect */}
        <div className="flex items-center justify-center mb-4">
          {singleNodes.map((id, i) => (
            <div key={id} className="flex items-center">
              <div className="w-52">
                <AgentCard
                  agent={getAgent(id)}
                  isExpanded={expandedId === id}
                  onToggle={() => toggleAgent(id)}
                />
              </div>
              {i < singleNodes.length - 1 && <Arrow />}
            </div>
          ))}
        </div>

        {/* Arrow down from architect */}
        <div className="flex justify-center">
          <Arrow vertical />
        </div>

        {/* Row 2: Parallel - Backend + Frontend */}
        <div className="flex items-center justify-center gap-6 mb-0">
          <div className="w-52">
            <AgentCard
              agent={getAgent("backend")}
              isExpanded={expandedId === "backend"}
              onToggle={() => toggleAgent("backend")}
            />
          </div>
          <div className="px-3 py-1 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 shadow-sm transition-colors duration-200 hover:bg-zinc-100 hover:border-zinc-300 dark:border-zinc-800/60 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:border-zinc-700">
            <span className="text-2xs font-mono uppercase tracking-wider">parallel</span>
          </div>
          <div className="w-52">
            <AgentCard
              agent={getAgent("frontend")}
              isExpanded={expandedId === "frontend"}
              onToggle={() => toggleAgent("frontend")}
            />
          </div>
        </div>

        {/* Arrow down */}
        <div className="flex justify-center">
          <Arrow vertical />
        </div>

        {/* Row 3: Reviewer -> Tester */}
        <div className="flex items-center justify-center mb-0">
          <div className="w-52">
            <AgentCard
              agent={getAgent("reviewer")}
              isExpanded={expandedId === "reviewer"}
              onToggle={() => toggleAgent("reviewer")}
            />
          </div>
          <Arrow />
          <div className="w-52">
            <AgentCard
              agent={getAgent("tester")}
              isExpanded={expandedId === "tester"}
              onToggle={() => toggleAgent("tester")}
            />
          </div>
        </div>

        {/* Arrow down to finalize */}
        <div className="flex justify-center">
          <Arrow vertical />
        </div>

        {/* Row 4: Orchestrator Finalizes */}
        <div className="flex justify-center">
          <div className="w-64 rounded-xl border border-emerald-500/40 bg-emerald-50 p-4 text-center hover:bg-emerald-100 transition-colors dark:border-emerald-500/30 dark:bg-emerald-500/5 dark:hover:bg-emerald-500/8">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Orchestrator Finalizes</p>
            <p className="text-xs text-zinc-600 mt-1 font-light dark:text-zinc-500">
              Task moved to tasks_done/
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
