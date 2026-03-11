import fs from "fs";
import os from "os";
import path from "path";
import { Header } from "@/components/header";
import { WorkflowDiagram } from "@/components/workflow-diagram";
import { ConfigViewer } from "@/components/config-viewer";
import { AgentEvolutionDiagram } from "@/components/agent-evolution-diagram";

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
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Workflow
          </h1>
          <p className="text-sm text-zinc-600 mt-2 font-light dark:text-zinc-500">
            Agent orchestration pipeline and configuration, plus agent evolution and the shared source files that sync across CLIs
          </p>
        </div>

        <div className="space-y-10">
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
