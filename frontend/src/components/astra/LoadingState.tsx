import React from "react";
import { cn } from "../../utils/cn";

export interface LoadingStateProps {
  label?: string;
  compact?: boolean;
  className?: string;
}

export function LoadingState({
  label = "Syncing telemetry...",
  compact = false,
  className,
}: LoadingStateProps) {
  if (compact) {
    return (
      <div className={cn("inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]", className)}>
        <span className="h-2 w-2 rounded-full bg-[#d4ff4f] animate-pulse" />
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-8",
        className
      )}
    >
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#d4ff4f]/25 border-t-[#d4ff4f]" />
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
        {label}
      </span>
    </div>
  );
}

export default LoadingState;
