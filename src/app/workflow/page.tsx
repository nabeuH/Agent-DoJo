import { WorkflowDiagram } from "@/components/workflow-diagram";
import { ConfigViewer } from "@/components/config-viewer";
import { AgentEvolutionDiagram } from "@/components/agent-evolution-diagram";
import { syncWorkflowSnapshotsFromDisk } from "@/lib/workflow";
import { GitBranch, Layers3, RefreshCcw, ShieldCheck } from "lucide-react";

export default function WorkflowPage() {
  const configGroups = syncWorkflowSnapshotsFromDisk();

  return (
    <div className="min-h-screen">
      <main className="page-wrap">
        <section className="panel-surface mesh-glow relative overflow-hidden p-6 lg:p-8">
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div className="max-w-3xl">
              <div className="section-kicker">Workflow</div>
              <h1 className="display-title mt-4 text-zinc-950 dark:text-zinc-50">Workflow</h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-600 dark:text-zinc-400">
                Agent orchestration pipeline and configuration, plus agent evolution and the shared source files that sync across CLIs.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: "Orchestration", value: "6 roles", detail: "User request to review and test", icon: GitBranch },
                { label: "Shared source", value: `${configGroups.length} groups`, detail: "Snapshot stored in app data", icon: Layers3 },
                { label: "Sync loop", value: "Snapshot + render", detail: "Shared config ingested before UI render", icon: RefreshCcw },
                { label: "Quality gate", value: "Review + test", detail: "Changes only count when verified", icon: ShieldCheck },
              ].map((item) => (
                <div key={item.label} className="rounded-[24px] border border-zinc-200/80 bg-white/88 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/72">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-500">{item.label}</p>
                    <item.icon className="h-4 w-4 text-emerald-500" />
                  </div>
                  <div className="mt-6 text-2xl font-semibold tracking-[-0.06em] text-zinc-950 dark:text-zinc-50">{item.value}</div>
                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="mt-10 space-y-10">
          <div className="animate-slide-up">
            <WorkflowDiagram />
          </div>
          <div className="animate-slide-up" style={{ animationDelay: "60ms" }}>
            <AgentEvolutionDiagram />
          </div>
          <div className="animate-slide-up" style={{ animationDelay: "100ms" }}>
            <ConfigViewer groups={configGroups} />
          </div>
        </div>
      </main>
    </div>
  );
}
