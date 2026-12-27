import React from "react";
import { cn } from "../../utils/cn";

export interface PageHeaderProps {
  kicker?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({ kicker, title, description, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-[var(--border)] pb-5 md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className="min-w-0 space-y-1.5">
        {kicker && (
          <div className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d4ff4f]" />
            <span>{kicker}</span>
          </div>
        )}
        <h1 className="text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)] md:text-[28px] leading-tight">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-muted)] md:text-[13px]">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
}

export default PageHeader;
