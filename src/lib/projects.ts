export type TaskBoardStatus = "backlog" | "in-progress" | "on-hold" | "testing" | "done";

export type TaskBoardCardSeed = {
  id: string;
  title: string;
  status: TaskBoardStatus;
  priority: "Low" | "Medium" | "High";
  projectSlug: string;
  projectName: string;
  description: string;
  tags: string[];
};

export type BacklogSection = {
  title: string;
  subtitle: string;
  tone: string;
  accent: string;
  items: string[];
  footer: string;
};

export type ProjectRecord = {
  slug: string;
  name: string;
  category: string;
  phase: string;
  summary: string;
  stack: string;
  health: string;
  updatedLabel: string;
  stats: {
    focus: string;
    completion: string;
    openItems: string;
    risk: string;
  };
  highlights: string[];
  backlog: BacklogSection[];
};

export const taskBoardColumns: { key: TaskBoardStatus; label: string; accent: string }[] = [
  { key: "backlog", label: "Backlog", accent: "bg-zinc-400" },
  { key: "in-progress", label: "In Progress", accent: "bg-amber-400" },
  { key: "on-hold", label: "On Hold", accent: "bg-rose-400" },
  { key: "testing", label: "Testing", accent: "bg-violet-400" },
  { key: "done", label: "Done", accent: "bg-emerald-400" },
];

export const projects: ProjectRecord[] = [
  {
    slug: "agent-ops-dojo",
    name: "Agent Ops Dojo",
    category: "Internal Operations Platform",
    phase: "Turning the dashboard into an operating system",
    summary:
      "Realtime control center for Claude Code and Codex sessions, with live monitoring, learnings capture, workflow visibility, and a product backlog focused on operational depth instead of placeholder planning content.",
    stack: "Next.js, TypeScript, WebSocket, SQLite, Playwright",
    health: "Strong core product, biggest gap is turning static planning into shared operational leverage",
    updatedLabel: "Updated today",
    stats: {
      focus: "Session health, planning, and analytics",
      completion: "72%",
      openItems: "18 backlog items",
      risk: "Medium product scope risk",
    },
    highlights: [
      "Live session monitoring, prompt timelines, Codex ingestion, and lessons logging already form a credible operations surface.",
      "The highest-value next step is replacing seeded planning data with persisted projects and tasks tied to real session history.",
      "The product should help triage, summarize, and improve agent work, not just display that work in motion.",
    ],
    backlog: [
      {
        title: "Next Up",
        subtitle: "6 tasks",
        tone: "bg-emerald-100/90 border-emerald-200/80 text-emerald-950 dark:bg-emerald-200/90 dark:border-emerald-100/70 dark:text-emerald-950",
        accent: "bg-emerald-500/80",
        items: [
          "Persist projects and task-board cards in SQLite instead of seeded files and localStorage",
          "Add stale-session detection based on last prompt and response activity",
          "Show connection status and reconnect state for the WebSocket feed",
          "Sort active sessions by newest activity instead of only start time",
          "Add quick filters for Claude vs Codex and sessions with lessons attached",
          "Make lessons actionable with resolved and applied states in the UI",
        ],
        footer: "Highest ROI work for making the app useful every day",
      },
      {
        title: "Operations Surface",
        subtitle: "6 tasks",
        tone: "bg-sky-100/90 border-sky-200/80 text-sky-950 dark:bg-sky-200/90 dark:border-sky-100/70 dark:text-sky-950",
        accent: "bg-sky-500/80",
        items: [
          "Add session actions for opening directories, copying metadata, and jumping to logs",
          "Highlight sessions awaiting a response versus actively progressing",
          "Surface unread prompt responses and last-sync timestamps",
          "Expand archive filtering by project, CLI type, duration, and prompt volume",
          "Add saved views for common debugging workflows",
          "Generate closed-session summaries with outcomes, lessons, and key prompts",
        ],
        footer: "Turns the dashboard into a practical triage console",
      },
      {
        title: "Bigger Bets",
        subtitle: "6 ideas",
        tone: "bg-amber-100/90 border-amber-200/80 text-amber-950 dark:bg-amber-200/90 dark:border-amber-100/70 dark:text-amber-950",
        accent: "bg-amber-500/80",
        items: [
          "Build project intelligence that groups sessions and failures by project automatically",
          "Add prompt analytics such as response delay, abandonment, and time-based heatmaps",
          "Introduce a command palette for sessions, projects, and board actions",
          "Ship threshold-based alerts for stalled or long-running sessions",
          "Move the Codex watcher toward incremental ingest instead of reparsing whole rollout files",
          "Snapshot external workflow config into app-owned storage instead of reading directly from ~/Agents at render time",
        ],
        footer: "Strategic work once the operational fundamentals are in place",
      },
    ],
  },
];

export const taskBoardSeed: TaskBoardCardSeed[] = [
  {
    id: "update-architecture-doc",
    title: "Update architecture.md to match the current system",
    status: "backlog",
    priority: "High",
    description:
      "Refresh docs/architecture.md so it reflects the current project structure, API surface, Codex ingestion flow, testing setup, and active frontend routes instead of the original MVP architecture.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Docs", "Architecture", "High Priority"],
  },
  {
    id: "stabilize-e2e-isolation",
    title: "Stabilize isolated E2E test environment",
    status: "backlog",
    priority: "High",
    description:
      "Finish stabilizing the Playwright environment so E2E runs use isolated data reliably, never leak lessons or archived sessions into production data, and stop flaking during fixture seeding.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Testing", "Reliability", "E2E"],
  },
  {
    id: "persist-projects-and-tasks",
    title: "Persist projects and tasks in SQLite",
    status: "backlog",
    priority: "High",
    description:
      "Replace seeded project and task-board data with database-backed records and APIs so the planning layer becomes shared, queryable, and tied to real work.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Backend", "Database", "Planning"],
  },
  {
    id: "stale-session-detection",
    title: "Add stale session detection",
    status: "backlog",
    priority: "High",
    description:
      "Detect sessions that have gone quiet based on last prompt and response timestamps, then surface that state clearly in the dashboard and detail views.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Realtime", "Health", "Sessions"],
  },
  {
    id: "websocket-connection-status",
    title: "Show WebSocket connection status",
    status: "backlog",
    priority: "High",
    description:
      "Expose reconnecting, disconnected, and last-sync states in the UI so users can trust or distrust the dashboard intentionally.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Realtime", "Frontend", "Reliability"],
  },
  {
    id: "session-activity-sorting",
    title: "Sort sessions by latest activity",
    status: "backlog",
    priority: "Medium",
    description:
      "Order active sessions by the newest prompt or response activity rather than only session start time to keep the hottest work at the top.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Dashboard", "UX", "Sessions"],
  },
  {
    id: "cli-and-lesson-filters",
    title: "Add Claude, Codex, and lessons filters",
    status: "backlog",
    priority: "Medium",
    description:
      "Let users quickly filter sessions by CLI type and whether a session has related lessons or review findings attached.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Filters", "Dashboard", "Lessons"],
  },
  {
    id: "resolved-and-applied-lessons",
    title: "Make lessons resolved and applied",
    status: "backlog",
    priority: "High",
    description:
      "Expose the existing resolved and applied lesson states in the UI so lessons become part of an improvement workflow instead of a passive log.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Lessons", "Workflow", "UI"],
  },
  {
    id: "session-actions",
    title: "Add session actions",
    status: "backlog",
    priority: "Medium",
    description:
      "Support opening working directories, copying session metadata, and jumping directly to relevant logs from the dashboard and session detail page.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Actions", "Productivity", "Sessions"],
  },
  {
    id: "session-health-states",
    title: "Show awaiting-response and active-progress states",
    status: "backlog",
    priority: "Medium",
    description:
      "Differentiate sessions that are waiting on an assistant reply from sessions that are actively producing new output.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Health", "Realtime", "UX"],
  },
  {
    id: "unread-responses-and-sync-timestamps",
    title: "Track unread responses and last sync time",
    status: "backlog",
    priority: "Medium",
    description:
      "Mark sessions with unseen assistant responses and show when the client last received realtime data.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Realtime", "State", "Dashboard"],
  },
  {
    id: "archive-advanced-filters",
    title: "Expand archive filtering",
    status: "backlog",
    priority: "Medium",
    description:
      "Add server-side archive filters for project, CLI type, duration, prompt count, and sessions that ended unexpectedly or generated lessons.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Archive", "Analytics", "Backend"],
  },
  {
    id: "saved-views",
    title: "Add saved dashboard views",
    status: "backlog",
    priority: "Low",
    description:
      "Support named filters such as Codex only, long-running, needs review, and sessions with new lessons.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["UX", "Filters", "Dashboard"],
  },
  {
    id: "session-summaries",
    title: "Generate closed session summaries",
    status: "backlog",
    priority: "Medium",
    description:
      "Create concise digests for completed sessions that capture the objective, key prompts, results, and lessons learned.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Summaries", "Archive", "AI"],
  },
  {
    id: "project-intelligence",
    title: "Build project intelligence",
    status: "backlog",
    priority: "Medium",
    description:
      "Group sessions, failures, and lessons by project automatically so the product can answer what is hot, blocked, or repeatedly failing.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Projects", "Analytics", "Insights"],
  },
  {
    id: "prompt-analytics",
    title: "Add prompt analytics",
    status: "backlog",
    priority: "Medium",
    description:
      "Track response delay, longest-running sessions, abandonment patterns, and prompt volume over time.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Analytics", "Prompts", "Metrics"],
  },
  {
    id: "command-palette",
    title: "Add command palette",
    status: "backlog",
    priority: "Low",
    description:
      "Introduce keyboard-first navigation for jumping to sessions, projects, filters, and common actions.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Keyboard", "Navigation", "UX"],
  },
  {
    id: "session-alerting",
    title: "Ship session alerting",
    status: "backlog",
    priority: "Medium",
    description:
      "Highlight sessions that exceed duration thresholds, stall, disconnect, or stop receiving responses.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Alerts", "Health", "Monitoring"],
  },
  {
    id: "incremental-codex-ingest",
    title: "Move Codex ingest to incremental sync",
    status: "backlog",
    priority: "Low",
    description:
      "Stop reparsing full rollout files on every poll and move the watcher toward incremental ingest so history scales cleanly.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Codex", "Performance", "Backend"],
  },
  {
    id: "workflow-config-snapshots",
    title: "Snapshot workflow config into app storage",
    status: "backlog",
    priority: "Low",
    description:
      "Reduce environment coupling by ingesting shared workflow config into app-owned storage instead of reading directly from ~/Agents during render.",
    projectSlug: "agent-ops-dojo",
    projectName: "Agent Ops Dojo",
    tags: ["Workflow", "Architecture", "Stability"],
  },
];

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}
