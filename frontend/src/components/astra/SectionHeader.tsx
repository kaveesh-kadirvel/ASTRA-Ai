import React from "react";
import { cn } from "../../utils/cn";

export interface SectionHeaderProps {
  kicker?: string;
  title: string;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({ kicker, title, action, className }: SectionHeaderProps) {
  return (
    <div className={cn("flex items-end justify-between gap-3", className)}>
      <div>
        {kicker && (
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--text-muted)] mb-1">
            {kicker}
          </p>
        )}
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export default SectionHeader;
