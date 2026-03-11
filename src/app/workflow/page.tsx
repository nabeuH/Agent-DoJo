import fs from "fs";
import os from "os";
import path from "path";
import { WorkflowDiagram } from "@/components/workflow-diagram";
import { ConfigViewer } from "@/components/config-viewer";
import { AgentEvolutionDiagram } from "@/components/agent-evolution-diagram";
import { GitBranch, Layers3, RefreshCcw, ShieldCheck } from "lucide-react";

const SHARED_AGENTS_DIR = path.join(os.homedir(), "Agents");

function readSharedFile(relativePath: string) {
  const absolutePath = path.join(SHARED_AGENTS_DIR, relativePath);
  return {
    absolutePath,
    content: fs.readFileSync(absolutePath, "utf8"),
  };
}

export default function WorkflowPage() {
  const globalSource = readSharedFile("AGENTS.md");
  const readmeSource = readSharedFile("README.md");

  const sharedAgentFiles = fs
    .readdirSync(SHARED_AGENTS_DIR)
    .filter((file) => file.endsWith(".md") && !["AGENTS.md", "README.md"].includes(file))
    .sort()
    .map((file) => {
      const source = readSharedFile(file);
      return {
        title: file,
        filePath: source.absolutePath,
        description: "Shared agent definition synced into Claude, Codex, and Gemini platform outputs",
        content: source.content,
      };
    });

  const lessonFiles = fs
    .readdirSync(path.join(SHARED_AGENTS_DIR, "lessons"))
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => {
      const source = readSharedFile(path.join("lessons", file));
      return {
        title: `lessons/${file}`,
        filePath: source.absolutePath,
        description: "Accumulated lessons logged from resolved dashboard mistakes",
        content: source.content,
      };
    });

  const configGroups = [
    {
      title: "Shared Root",
      description:
        "These files are the upstream definitions. Platform-specific files are generated from here by sync scripts.",
      sections: [
        {
          title: "AGENTS.md",
          filePath: globalSource.absolutePath,
          description: "Global source-of-truth instructions used to generate platform-specific global guidance",
          content: globalSource.content,
        },
        {
          title: "README.md",
          filePath: readmeSource.absolutePath,
          description: "Sync commands and generated output targets for Claude, Codex, and Gemini",
          content: readmeSource.content,
        },
      ],
    },
    {
      title: "Shared Agent Definitions",
      description:
        "Each of these markdown files defines a specialist agent role before platform adapters render them into CLI-specific formats.",
      sections: sharedAgentFiles,
    },
    {
      title: "Evolution Lessons",
      description:
        "Lessons logged from resolved mistakes feed the evolution loop and get appended into the shared source before syncing outward.",
      sections: lessonFiles,
    },
  ];

  return (
    <div className="min-h-screen">
      <main className="page-wrap">
        <section className="panel-surface mesh-glow relative overflow-hidden p-6 lg:p-8">
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div className="max-w-3xl">
              <div className="section-kicker">Workflow</div>
              <h1 className="display-title mt-4 text-zinc-950 dark:text-zinc-50">
                Workflow
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-600 dark:text-zinc-400">
                Agent orchestration pipeline and configuration, plus agent evolution and the shared
                source files that sync across CLIs.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  label: "Orchestration",
                  value: "6 roles",
                  detail: "User request to review and test",
                  icon: GitBranch,
                },
                {
                  label: "Shared source",
                  value: "1 root",
                  detail: "~/Agents feeds every runtime",
                  icon: Layers3,
                },
                {
                  label: "Sync loop",
                  value: "Always current",
                  detail: "Lessons move back into the system",
                  icon: RefreshCcw,
                },
                {
                  label: "Quality gate",
                  value: "Review + test",
                  detail: "Changes only count when verified",
                  icon: ShieldCheck,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[24px] border border-zinc-200/80 bg-white/88 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/72"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-500">{item.label}</p>
                    <item.icon className="h-4 w-4 text-emerald-500" />
                  </div>
                  <div className="mt-6 text-2xl font-semibold tracking-[-0.06em] text-zinc-950 dark:text-zinc-50">
                    {item.value}
                  </div>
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
