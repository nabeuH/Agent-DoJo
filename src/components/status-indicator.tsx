import { cn } from "@/lib/utils";

interface StatusIndicatorProps {
  status: "active" | "closed";
  className?: string;
}

export function StatusIndicator({ status, className }: StatusIndicatorProps) {
  return (
    <span className={cn("relative flex h-2.5 w-2.5", className)}>
      {status === "active" && (
        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
      )}
      <span
        className={cn(
          "relative inline-flex rounded-full h-2.5 w-2.5",
          status === "active" ? "bg-emerald-500" : "bg-zinc-600"
        )}
      />
    </span>
  );
}

export function StatusBadge({ status }: { status: "active" | "closed" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors",
        status === "active"
          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
          : "bg-zinc-100 text-zinc-700 border border-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-400 dark:border-zinc-700/50"
      )}
    >
      <StatusIndicator status={status} />
      {status === "active" ? "Active" : "Closed"}
    </span>
  );
}

export function CliTypeBadge({
  cliType,
  decorative = false,
}: {
  cliType: "claude" | "codex";
  decorative?: boolean;
}) {
  return (
    <span
      aria-hidden={decorative}
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border",
        cliType === "codex"
          ? "border-green-500/20 bg-green-500/10 text-green-500"
          : "border-orange-500/20 bg-orange-500/10 text-orange-500"
      )}
    >
      {cliType === "codex" ? "Codex CLI" : "Claude Code"}
    </span>
  );
}
