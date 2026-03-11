import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { getProjectBySlug } from "@/lib/projects";
import { ArrowLeft, ArrowUpRight, FolderKanban } from "lucide-react";

type ProjectDetailPageProps = {
  params: {
    slug: string;
  };
};

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const project = getProjectBySlug(params.slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-10">
        <section className="relative overflow-hidden rounded-[32px] border border-zinc-200/70 bg-white/85 p-6 shadow-[0_30px_90px_-60px_rgba(16,185,129,0.4)] backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-900/70">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.14),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.12),_transparent_28%)]" />
          <div className="relative">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-100/80 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-200/80 dark:border-zinc-700/70 dark:bg-zinc-800/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <ArrowLeft className="h-4 w-4" />
              All projects
            </Link>

            <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-300">
                  <FolderKanban className="h-3.5 w-3.5" />
                  {project.category}
                </div>
                <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {project.name}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {project.summary}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <span className="rounded-full border border-zinc-200/80 bg-zinc-100/80 px-3 py-1.5 dark:border-zinc-700/70 dark:bg-zinc-800/70">
                    {project.phase}
                  </span>
                  <span className="rounded-full border border-zinc-200/80 bg-zinc-100/80 px-3 py-1.5 dark:border-zinc-700/70 dark:bg-zinc-800/70">
                    {project.stack}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200/80 bg-zinc-100/80 px-3 py-1.5 dark:border-zinc-700/70 dark:bg-zinc-800/70">
                    {project.updatedLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-zinc-200/80 bg-white/85 px-4 py-4 text-center dark:border-zinc-800/80 dark:bg-zinc-950/70">
                  <div className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {project.stats.completion}
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">
                    Completion
                  </div>
                </div>
                <div className="rounded-2xl border border-zinc-200/80 bg-white/85 px-4 py-4 text-center dark:border-zinc-800/80 dark:bg-zinc-950/70">
                  <div className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {project.stats.focus}
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">
                    Current focus
                  </div>
                </div>
                <div className="rounded-2xl border border-zinc-200/80 bg-white/85 px-4 py-4 text-center dark:border-zinc-800/80 dark:bg-zinc-950/70">
                  <div className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {project.stats.openItems}
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">
                    Open items
                  </div>
                </div>
                <div className="rounded-2xl border border-zinc-200/80 bg-white/85 px-4 py-4 text-center dark:border-zinc-800/80 dark:bg-zinc-950/70">
                  <div className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {project.stats.risk}
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">
                    Delivery risk
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="mb-5">
              <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Current backlog
              </h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                The planning view for this specific project: immediate deliverables, issues, and higher-upside experiments.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 stagger-children">
              {project.backlog.map((card) => (
                <article
                  key={card.title}
                  className={`animate-slide-up rounded-[28px] border p-6 shadow-[0_20px_60px_-45px_rgba(15,23,42,0.7)] transition-transform duration-200 hover:-translate-y-1 ${card.tone}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] opacity-70">
                        <span className={`h-2.5 w-2.5 rounded-full ${card.accent}`} />
                        {card.subtitle}
                      </div>
                      <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                        {card.title}
                      </h3>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3.5">
                    {card.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-[15px] leading-5">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-black/15 bg-white/45 text-[10px] font-bold">
                          ✓
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 border-t border-black/10 pt-4 text-sm font-medium opacity-70">
                    {card.footer}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-[28px] border border-zinc-200/70 bg-white/80 p-6 dark:border-zinc-800/70 dark:bg-zinc-900/60">
              <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                Project snapshot
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {project.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[28px] border border-zinc-200/70 bg-white/80 p-6 dark:border-zinc-800/70 dark:bg-zinc-900/60">
              <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                Use this view for
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-500" />
                  <span>Checking what is most important before opening implementation files.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-500" />
                  <span>Separating immediate bugs from strategic ideas so the work stays realistic.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-500" />
                  <span>Keeping the visual and product direction visible while the codebase evolves.</span>
                </li>
              </ul>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
