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
    slug: "agents-dashboard",
    name: "Agents Dashboard",
    category: "Internal Product",
    phase: "Shipping UI foundations",
    summary:
      "Operational home for live agent sessions, learnings, workflows, and now a more deliberate project planning layer.",
    stack: "Next.js, WebSocket, SQLite",
    health: "Strong momentum, visual system still tightening",
    updatedLabel: "Updated today",
    stats: {
      focus: "Task board and project visibility",
      completion: "68%",
      openItems: "29 open items",
      risk: "Low delivery risk",
    },
    highlights: [
      "Dashboard shell is stable enough to support deeper planning surfaces.",
      "The main opportunity is making project state easier to scan at a glance.",
      "A small round of naming and navigation cleanup will remove visible friction.",
    ],
    backlog: [
      {
        title: "Shipping Next",
        subtitle: "6 tasks",
        tone: "bg-emerald-100/90 border-emerald-200/80 text-emerald-950 dark:bg-emerald-200/90 dark:border-emerald-100/70 dark:text-emerald-950",
        accent: "bg-emerald-500/80",
        items: [
          "Make the dashboard cards sortable by newest prompt activity",
          "Add compact and expanded density modes for the sessions grid",
          "Show a reconnect banner when WebSocket sync drops",
          "Add a quick filter for Claude versus Codex sessions",
          "Surface archived session counts in the dashboard header",
          "Highlight sessions with unread prompt responses",
        ],
        footer: "Best payoff for day-to-day usability",
      },
      {
        title: "UI Bugs",
        subtitle: "5 fixes",
        tone: "bg-rose-100/90 border-rose-200/80 text-rose-950 dark:bg-rose-200/90 dark:border-rose-100/70 dark:text-rose-950",
        accent: "bg-rose-500/80",
        items: [
          "Prevent nav items from feeling cramped on narrow laptop widths",
          "Stop loading skeleton cards from shifting page height",
          "Normalize empty-state spacing between dashboard and archive",
          "Ensure long project paths wrap cleanly instead of overflowing cards",
          "Remove leftover route labels that no longer match page names",
        ],
        footer: "Small visible polish wins",
      },
      {
        title: "Research Queue",
        subtitle: "4 ideas",
        tone: "bg-amber-100/90 border-amber-200/80 text-amber-950 dark:bg-amber-200/90 dark:border-amber-100/70 dark:text-amber-950",
        accent: "bg-amber-500/80",
        items: [
          "Explore saved dashboard views for different debugging workflows",
          "Test a command palette for navigating sessions and actions",
          "Try a split-pane session detail layout with pinned prompt context",
          "Experiment with timeline heatmaps for prompt volume by hour",
        ],
        footer: "Worth prototyping before full implementation",
      },
    ],
  },
  {
    slug: "portfolio-rebuild",
    name: "Portfolio Rebuild",
    category: "Personal Brand",
    phase: "Clarifying narrative and interaction design",
    summary:
      "A sharper portfolio focused on case studies, product taste, and the kind of systems work that feeds the dashboard itself.",
    stack: "Next.js, Motion, MDX",
    health: "Good concept direction, content still underwritten",
    updatedLabel: "Updated yesterday",
    stats: {
      focus: "Case study structure",
      completion: "42%",
      openItems: "17 open items",
      risk: "Medium content risk",
    },
    highlights: [
      "Needs stronger project storytelling instead of generic feature lists.",
      "Homepage visual direction is close, but supporting pages feel unfinished.",
      "The biggest blocker is writing concise, defensible case study copy.",
    ],
    backlog: [
      {
        title: "Content Pass",
        subtitle: "5 drafts",
        tone: "bg-sky-100/90 border-sky-200/80 text-sky-950 dark:bg-sky-200/90 dark:border-sky-100/70 dark:text-sky-950",
        accent: "bg-sky-500/80",
        items: [
          "Rewrite the homepage intro so it says what problems you solve",
          "Draft an Agents Dashboard case study with real constraints and outcomes",
          "Add a small section on systems thinking and tooling design",
          "Trim weak filler lines from the project gallery",
          "Write a clearer contact CTA for freelance and product roles",
        ],
        footer: "Content quality will determine whether the redesign lands",
      },
      {
        title: "Experience Bugs",
        subtitle: "4 bugs",
        tone: "bg-orange-100/90 border-orange-200/80 text-orange-950 dark:bg-orange-200/90 dark:border-orange-100/70 dark:text-orange-950",
        accent: "bg-orange-500/80",
        items: [
          "Fix mobile hero overflow on narrow screens",
          "Reduce layout shift when project thumbnails lazy-load",
          "Stop footer links from wrapping awkwardly on tablets",
          "Correct inconsistent image corner radii between sections",
        ],
        footer: "These bugs undercut an otherwise strong first impression",
      },
    ],
  },
  {
    slug: "prompt-lab",
    name: "Prompt Lab",
    category: "Experimentation",
    phase: "Validating workflow patterns",
    summary:
      "A side project for testing prompt workflows, reusable evaluation harnesses, and benchmark-style feedback loops across agents.",
    stack: "TypeScript, CLI tooling, local datasets",
    health: "Promising concept, needs scope discipline",
    updatedLabel: "Updated 2 days ago",
    stats: {
      focus: "Evaluation loop design",
      completion: "33%",
      openItems: "14 open items",
      risk: "Medium research risk",
    },
    highlights: [
      "Core value is comparison and repeatability, not just storing prompts.",
      "The current CLI shape works, but reporting feels too raw.",
      "A smaller v1 could unlock learning faster than a broad platform build.",
    ],
    backlog: [
      {
        title: "Core Experiments",
        subtitle: "4 tracks",
        tone: "bg-violet-100/90 border-violet-200/80 text-violet-950 dark:bg-violet-200/90 dark:border-violet-100/70 dark:text-violet-950",
        accent: "bg-violet-500/80",
        items: [
          "Add reusable task fixtures for side-by-side agent comparisons",
          "Create a concise benchmark report export",
          "Track regression notes after each prompt tweak",
          "Design a local-only persistence model before any syncing work",
        ],
        footer: "Keep this one focused on learning velocity",
      },
      {
        title: "Future Bets",
        subtitle: "3 ideas",
        tone: "bg-stone-100/95 border-stone-200/80 text-stone-950 dark:bg-stone-200/95 dark:border-stone-100/70 dark:text-stone-950",
        accent: "bg-stone-500/80",
        items: [
          "Prototype a visual diff for agent outputs",
          "Generate improvement suggestions from historical runs",
          "Bundle repeatable datasets for common coding tasks",
        ],
        footer: "Nice upside, but not for the first release",
      },
    ],
  },
];

export const taskBoardSeed: TaskBoardCardSeed[] = [
  {
    id: "agents-density-toggle",
    title: "Board density toggle",
    status: "backlog",
    priority: "Medium",
    description: "Add a compact mode so the task board can show more work without feeling cramped.",
    projectSlug: "agents-dashboard",
    projectName: "Agents Dashboard",
    tags: ["UI", "Navigation"],
  },
  {
    id: "portfolio-case-study",
    title: "Portfolio case study draft",
    status: "backlog",
    priority: "High",
    description: "Write the first serious case study for the dashboard with constraints, tradeoffs, and outcomes.",
    projectSlug: "portfolio-rebuild",
    projectName: "Portfolio Rebuild",
    tags: ["Content", "Story"],
  },
  {
    id: "prompt-fixture-pack",
    title: "Benchmark fixture pack",
    status: "backlog",
    priority: "Low",
    description: "Define three repeatable tasks that Prompt Lab can run across multiple agents.",
    projectSlug: "prompt-lab",
    projectName: "Prompt Lab",
    tags: ["Research", "CLI"],
  },
  {
    id: "agents-projects-index",
    title: "Projects index redesign",
    status: "in-progress",
    priority: "High",
    description: "Turn the projects page into a scrollable overview that leads naturally into project detail pages.",
    projectSlug: "agents-dashboard",
    projectName: "Agents Dashboard",
    tags: ["Product", "Frontend"],
  },
  {
    id: "portfolio-hero-overflow",
    title: "Hero overflow fix",
    status: "in-progress",
    priority: "Medium",
    description: "Tighten typography and media sizing so the portfolio hero behaves on tablet widths.",
    projectSlug: "portfolio-rebuild",
    projectName: "Portfolio Rebuild",
    tags: ["Responsive", "Visual"],
  },
  {
    id: "agents-mobile-nav",
    title: "Header crowding audit",
    status: "on-hold",
    priority: "Medium",
    description: "Rework narrow-width nav behavior after the task board route settles.",
    projectSlug: "agents-dashboard",
    projectName: "Agents Dashboard",
    tags: ["Nav", "Polish"],
  },
  {
    id: "prompt-cli-report",
    title: "CLI report shape",
    status: "testing",
    priority: "Medium",
    description: "Define the smallest useful report Prompt Lab can output after an experiment run.",
    projectSlug: "prompt-lab",
    projectName: "Prompt Lab",
    tags: ["Output", "Research"],
  },
  {
    id: "agents-navigation-naming",
    title: "Navigation naming cleanup",
    status: "testing",
    priority: "Low",
    description: "Verify labels, routes, and page titles all reflect the current information architecture.",
    projectSlug: "agents-dashboard",
    projectName: "Agents Dashboard",
    tags: ["Polish", "QA"],
  },
  {
    id: "portfolio-gallery-motion",
    title: "Project gallery motion pass",
    status: "testing",
    priority: "High",
    description: "Tune entry motion so the portfolio feels intentional rather than template-driven.",
    projectSlug: "portfolio-rebuild",
    projectName: "Portfolio Rebuild",
    tags: ["Motion", "Design"],
  },
  {
    id: "agents-task-board-visual",
    title: "Task board visual system",
    status: "done",
    priority: "High",
    description: "Establish the dark sprint-board interface that makes project work easier to scan.",
    projectSlug: "agents-dashboard",
    projectName: "Agents Dashboard",
    tags: ["Complete", "UI"],
  },
  {
    id: "portfolio-section-map",
    title: "Case study section map",
    status: "done",
    priority: "Medium",
    description: "Lay out the content structure for stronger project storytelling on the portfolio rebuild.",
    projectSlug: "portfolio-rebuild",
    projectName: "Portfolio Rebuild",
    tags: ["Content", "Structure"],
  },
];

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}
