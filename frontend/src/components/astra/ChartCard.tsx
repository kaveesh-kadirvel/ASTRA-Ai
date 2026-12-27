import React from "react";
import { cn } from "../../utils/cn";

export interface ChartCardProps {
  title: string;
  description?: string;
  kicker?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

export function ChartCard({
  title,
  description,
  kicker,
  action,
  children,
  className,
  contentClassName,
}: ChartCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
        <div className="min-w-0 space-y-0.5">
          {kicker && (
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#d4ff4f]">
              {kicker}
            </p>
          )}
          <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)] truncate">
            {title}
          </h3>
          {description && (
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className={cn("p-5", contentClassName)}>{children}</div>
    </div>
  );
}

export default ChartCard;
