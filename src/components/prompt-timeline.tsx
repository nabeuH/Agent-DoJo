"use client";

import { formatTimestamp, type Prompt } from "@/lib/utils";
import { MessageSquare, Bot, Clock } from "lucide-react";

interface PromptTimelineProps {
  prompts: Prompt[];
}

export function PromptTimeline({ prompts }: PromptTimelineProps) {
  const sortedPrompts = [...prompts].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  if (sortedPrompts.length === 0) {
    return (
      <div className="panel-surface animate-fade-in py-16 text-center">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/80">
          <MessageSquare className="w-5 h-5 text-zinc-500 dark:text-zinc-600" strokeWidth={1.5} />
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-500">No prompts yet</p>
      </div>
    );
  }

  return (
    <div className="relative stagger-children">
      <div className="absolute bottom-6 left-[21px] top-6 w-px bg-gradient-to-b from-emerald-500/30 via-zinc-300 to-transparent dark:via-zinc-800" />

      <div className="space-y-4">
        {sortedPrompts.map((prompt, index) => (
          <div
            key={prompt.id}
            className="relative pl-12 opacity-0 animate-slide-up"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <div className="absolute left-[14px] top-6 h-4 w-4 rounded-full border-2 border-emerald-500/30 bg-white ring-4 ring-zinc-50 dark:bg-zinc-900 dark:ring-zinc-950" />

            <div className="panel-surface overflow-hidden transition-all duration-200 hover:border-zinc-300 dark:hover:border-zinc-700/70">
              <div className="border-b border-zinc-200/70 px-5 py-4 dark:border-zinc-800/70">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1">
                    <MessageSquare className="h-3 w-3 text-emerald-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700 dark:text-emerald-300">
                      Prompt
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-600">
                    <Clock className="h-3 w-3" />
                    <span className="text-xs font-mono">
                      {formatTimestamp(prompt.timestamp)}
                    </span>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-zinc-800 dark:text-zinc-200">
                  {prompt.text}
                </p>
              </div>

              {prompt.response && (
                <div className="bg-zinc-50/85 px-5 py-4 dark:bg-zinc-900/70">
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/80 px-3 py-1 dark:border-zinc-800/70 dark:bg-zinc-950/70">
                      <Bot className="h-3 w-3 text-zinc-500 dark:text-zinc-400" />
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-600 dark:text-zinc-400">
                        Response
                      </span>
                    </div>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-zinc-700 dark:text-zinc-400">
                    {prompt.response}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
