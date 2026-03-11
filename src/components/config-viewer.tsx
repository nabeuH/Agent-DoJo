"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronRight, FileCode2, FolderTree } from "lucide-react";

export interface ConfigSection {
  title: string;
  filePath: string;
  content: string;
  description?: string;
}

interface ConfigGroup {
  title: string;
  description: string;
  sections: ConfigSection[];
}

function ConfigBlock({ section }: { section: ConfigSection }) {
  const [isOpen, setIsOpen] = useState(false);
  const lineCount = section.content.split("\n").length;

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white/90 overflow-hidden transition-all duration-200 hover:border-zinc-300 shadow-sm dark:border-zinc-800/70 dark:bg-zinc-900/40 dark:hover:border-zinc-700/60 dark:shadow-none">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-zinc-50/80 transition-colors cursor-pointer dark:hover:bg-zinc-800/20"
      >
        <div className="flex items-center gap-3 min-w-0">
          <ChevronRight
            className={cn(
              "w-4 h-4 text-zinc-500 transition-transform duration-200 shrink-0",
              isOpen && "rotate-90"
            )}
          />
          <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/60">
            <FileCode2 className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
          </div>
          <div className="text-left min-w-0">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">
              {section.title}
            </h3>
            <p className="text-xs text-zinc-600 font-mono truncate dark:text-zinc-500">
              {section.filePath}
            </p>
            {section.description && (
              <p className="text-xs text-zinc-500 mt-1 dark:text-zinc-600">
                {section.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-3 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500">
          <span>{lineCount} lines</span>
        </div>
      </button>

      <div
        className={cn(
          "transition-all duration-300 ease-in-out overflow-hidden",
          isOpen ? "max-h-[2200px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="border-t border-zinc-100 dark:border-zinc-800/60">
          <pre className="p-5 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap break-words">
            {section.content.split("\n").map((line, i) => (
              <div key={i} className="flex">
                <span className="inline-block w-8 shrink-0 text-right mr-4 text-zinc-400 select-none dark:text-zinc-700">
                  {i + 1}
                </span>
                <span className="text-zinc-700 dark:text-zinc-400">{line}</span>
              </div>
            ))}
          </pre>
        </div>
      </div>
    </div>
  );
}

function ConfigGroupSection({ group }: { group: ConfigGroup }) {
  return (
    <section className="rounded-[28px] border border-zinc-200/80 bg-gradient-to-br from-white to-zinc-50/60 p-6 shadow-sm dark:border-zinc-800/70 dark:bg-zinc-900/30 dark:from-zinc-900/50 dark:to-zinc-950/30 dark:shadow-none">
      <div className="flex items-start gap-3 mb-5">
        <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/70">
          <FolderTree className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {group.title}
          </h3>
          <p className="text-sm text-zinc-600 mt-1 dark:text-zinc-500">
            {group.description}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {group.sections.map((section) => (
          <ConfigBlock key={section.filePath} section={section} />
        ))}
      </div>
    </section>
  );
}

export function ConfigViewer({ groups }: { groups: ConfigGroup[] }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-zinc-900 mb-1 dark:text-zinc-100">
          Shared Source Files
        </h2>
        <p className="text-sm text-zinc-600 mb-5 font-light dark:text-zinc-500">
          Real upstream definitions loaded from the shared `~/Agents` directory
        </p>
      </div>

      {groups.map((group) => (
        <ConfigGroupSection key={group.title} group={group} />
      ))}
    </div>
  );
}
