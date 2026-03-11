import fs from "fs";
import path from "path";
import { getWorkflowSnapshots, resolveWorkflowSnapshotsDir, saveWorkflowSnapshot } from "@/lib/db";

function safeReadFile(filePath: string) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return null;
  }
}

export function syncWorkflowSnapshotsFromDisk() {
  const rootDir = resolveWorkflowSnapshotsDir();
  if (!fs.existsSync(rootDir)) {
    return getWorkflowSnapshots();
  }

  const sharedRoot = [
    {
      id: "shared-root-agents",
      title: "AGENTS.md",
      relativePath: "AGENTS.md",
      description: "Global source-of-truth instructions used to generate platform-specific guidance",
      groupTitle: "Shared Root",
      groupDescription:
        "These files are the upstream definitions. Platform-specific files are generated from here by sync scripts.",
    },
    {
      id: "shared-root-readme",
      title: "README.md",
      relativePath: "README.md",
      description: "Sync commands and generated output targets for Claude, Codex, and Gemini",
      groupTitle: "Shared Root",
      groupDescription:
        "These files are the upstream definitions. Platform-specific files are generated from here by sync scripts.",
    },
  ];

  for (const entry of sharedRoot) {
    const absolutePath = path.join(rootDir, entry.relativePath);
    const content = safeReadFile(absolutePath);
    if (!content) continue;

    saveWorkflowSnapshot({
      id: entry.id,
      title: entry.title,
      filePath: absolutePath,
      description: entry.description,
      content,
      groupTitle: entry.groupTitle,
      groupDescription: entry.groupDescription,
    });
  }

  const agentFiles = fs
    .readdirSync(rootDir)
    .filter((file) => file.endsWith(".md") && !["AGENTS.md", "README.md"].includes(file))
    .sort();

  for (const file of agentFiles) {
    const absolutePath = path.join(rootDir, file);
    const content = safeReadFile(absolutePath);
    if (!content) continue;

    saveWorkflowSnapshot({
      id: `shared-agent-${file}`,
      title: file,
      filePath: absolutePath,
      description: "Shared agent definition synced across supported CLIs",
      content,
      groupTitle: "Shared Agent Definitions",
      groupDescription:
        "Each markdown file defines a specialist agent role before platform adapters render them into CLI-specific formats.",
    });
  }

  const lessonsDir = path.join(rootDir, "lessons");
  if (fs.existsSync(lessonsDir)) {
    const lessonFiles = fs.readdirSync(lessonsDir).filter((file) => file.endsWith(".md")).sort();
    for (const file of lessonFiles) {
      const absolutePath = path.join(lessonsDir, file);
      const content = safeReadFile(absolutePath);
      if (!content) continue;

      saveWorkflowSnapshot({
        id: `lesson-${file}`,
        title: `lessons/${file}`,
        filePath: absolutePath,
        description: "Accumulated lessons logged from resolved dashboard issues",
        content,
        groupTitle: "Evolution Lessons",
        groupDescription:
          "Lessons logged from resolved issues feed the evolution loop and get appended into the shared source before syncing outward.",
      });
    }
  }

  return getWorkflowSnapshots();
}
