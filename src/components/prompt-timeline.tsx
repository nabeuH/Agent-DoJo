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
      <div className="text-center py-16 animate-fade-in">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-zinc-100 border border-zinc-200 mb-4 dark:bg-zinc-900/80 dark:border-zinc-800">
          <MessageSquare className="w-5 h-5 text-zinc-500 dark:text-zinc-600" strokeWidth={1.5} />
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-500">No prompts yet</p>
      </div>
    );
  }

  return (
    <div className="relative stagger-children">
      {/* Timeline line */}
      <div className="absolute left-[15px] top-6 bottom-6 w-px bg-gradient-to-b from-zinc-200 via-zinc-300 to-transparent dark:from-zinc-700 dark:via-zinc-800" />

      <div className="space-y-4">
        {sortedPrompts.map((prompt, index) => (
          <div
            key={prompt.id}
            className="relative pl-10 opacity-0 animate-slide-up"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            {/* Timeline dot */}
            <div className="absolute left-[9px] top-4 h-3 w-3 rounded-full border-2 border-blue-500/40 bg-white ring-4 ring-zinc-100 dark:bg-zinc-900 dark:ring-zinc-950" />

            <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden transition-all duration-200 hover:border-zinc-300 shadow-sm dark:border-zinc-800/70 dark:bg-zinc-900/40 dark:hover:border-zinc-700/70 dark:shadow-none">
              {/* Prompt section */}
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20">
                    <MessageSquare className="w-3 h-3 text-blue-400" />
                    <span className="text-xs font-medium text-blue-400">Prompt</span>
                  </div>
                  <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-600">
                    <Clock className="w-3 h-3" />
                    <span className="text-xs font-mono">
                      {formatTimestamp(prompt.timestamp)}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-zinc-900 whitespace-pre-wrap break-words leading-relaxed dark:text-zinc-200">
                  {prompt.text}
                </p>
              </div>

              {/* Response section */}
              {prompt.response && (
                <div className="border-t border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800/60 dark:bg-zinc-900/60">
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                      <Bot className="w-3 h-3 text-emerald-400" />
                      <span className="text-xs font-medium text-emerald-400">Response</span>
                    </div>
                  </div>
                  <p className="text-sm text-zinc-700 whitespace-pre-wrap break-words leading-relaxed dark:text-zinc-400">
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
