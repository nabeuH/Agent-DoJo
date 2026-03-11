import Link from "next/link";
import { projects } from "@/lib/projects";
import { ArrowRight, FolderKanban, Layers3, Radar, Sparkles } from "lucide-react";

export default function ProjectsPage() {
  const focusLanes = projects.reduce((sum, project) => sum + project.backlog.length, 0);
  const openItems = projects.reduce(
    (sum, project) => sum + project.backlog.reduce((projectSum, card) => projectSum + card.items.length, 0),
    0
  );

  return (
    <div className="min-h-screen">
      <main className="page-wrap max-w-6xl">
        <section className="panel-surface mesh-glow relative overflow-hidden p-6 lg:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.15),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.12),_transparent_30%)]" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-300">
                <FolderKanban className="h-3.5 w-3.5" />
                Projects
              </div>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-zinc-950 dark:text-zinc-50 sm:text-5xl">
                Active projects and their current state
              </h1>
              <p className="mt-4 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                Scroll the stack, open a project, and see the tasks, bugs, and bets that matter right now.
                This is the higher-level project view; the detailed sprint planning lives on the task board.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:w-auto">
              <div className="rounded-2xl border border-zinc-200/80 bg-white/80 px-4 py-4 text-center dark:border-zinc-800/70 dark:bg-zinc-950/60">
                <div className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">{projects.length}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">Projects</div>
              </div>
              <div className="rounded-2xl border border-zinc-200/80 bg-white/80 px-4 py-4 text-center dark:border-zinc-800/70 dark:bg-zinc-950/60">
                <div className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">{focusLanes}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">Focus lanes</div>
              </div>
              <div className="rounded-2xl border border-zinc-200/80 bg-white/80 px-4 py-4 text-center dark:border-zinc-800/70 dark:bg-zinc-950/60">
                <div className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">{openItems}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">Open items</div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-6">
          {projects.map((project, index) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="group block overflow-hidden rounded-[30px] border border-zinc-200/70 bg-white/85 p-6 shadow-[0_24px_80px_-60px_rgba(15,23,42,0.55)] transition duration-200 hover:-translate-y-1 hover:border-zinc-300 dark:border-zinc-800/70 dark:bg-zinc-900/60 dark:hover:border-zinc-700"
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-500">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <span className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                    <span>{project.category}</span>
                    <span className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                    <span>{project.updatedLabel}</span>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                        {project.name}
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                        {project.summary}
                      </p>
                    </div>
                    <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-zinc-400 transition group-hover:translate-x-1 group-hover:text-zinc-700 dark:group-hover:text-zinc-200" />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                    <span className="rounded-full border border-zinc-200/80 bg-zinc-100/80 px-3 py-1.5 dark:border-zinc-700/70 dark:bg-zinc-800/60">
                      {project.phase}
                    </span>
                    <span className="rounded-full border border-zinc-200/80 bg-zinc-100/80 px-3 py-1.5 dark:border-zinc-700/70 dark:bg-zinc-800/60">
                      {project.stack}
                    </span>
                    <span className="rounded-full border border-zinc-200/80 bg-zinc-100/80 px-3 py-1.5 dark:border-zinc-700/70 dark:bg-zinc-800/60">
                      {project.health}
                    </span>
                  </div>
                </div>

                <div className="grid min-w-0 flex-1 grid-cols-2 gap-3 lg:max-w-md">
                  <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/60">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500">
                      <Layers3 className="h-3.5 w-3.5" />
                      Completion
                    </div>
                    <div className="mt-3 text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
                      {project.stats.completion}
                    </div>
                    <div className="mt-1 text-sm text-zinc-500">{project.stats.openItems}</div>
                  </div>
                  <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/60">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500">
                      <Radar className="h-3.5 w-3.5" />
                      Current focus
                    </div>
                    <div className="mt-3 text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {project.stats.focus}
                    </div>
                    <div className="mt-1 text-sm text-zinc-500">{project.stats.risk}</div>
                  </div>
                  <div className="col-span-2 rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-4 dark:border-zinc-800/80 dark:bg-zinc-950/60">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500">
                      <Sparkles className="h-3.5 w-3.5" />
                      Snapshot
                    </div>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                      {project.highlights.slice(0, 2).map((highlight) => (
                        <li key={highlight} className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}
