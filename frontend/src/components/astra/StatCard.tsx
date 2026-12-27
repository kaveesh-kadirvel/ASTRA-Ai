import React from "react";
import { cn } from "../../utils/cn";

export interface StatCardProps {
  label: string;
  value: string | number;
  meta?: string;
  icon?: React.ReactNode;
  accent?: "lime" | "critical" | "high" | "medium" | "low" | "neutral";
  trend?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

const ACCENT_STYLES: Record<NonNullable<StatCardProps["accent"]>, { bar: string; icon: string; meta: string }> = {
  lime: {
    bar: "bg-[#d4ff4f]",
    icon: "border-[#d4ff4f]/25 bg-[#d4ff4f]/10 text-[#d4ff4f]",
    meta: "text-[#d4ff4f]",
  },
  critical: {
    bar: "bg-red-500",
    icon: "border-red-500/25 bg-red-500/10 text-red-400",
    meta: "text-red-400",
  },
  high: {
    bar: "bg-amber-500",
    icon: "border-amber-500/25 bg-amber-500/10 text-amber-400",
    meta: "text-amber-400",
  },
  medium: {
    bar: "bg-yellow-400",
    icon: "border-yellow-400/25 bg-yellow-400/10 text-yellow-300",
    meta: "text-yellow-300",
  },
  low: {
    bar: "bg-emerald-400",
    icon: "border-emerald-400/25 bg-emerald-400/10 text-emerald-400",
    meta: "text-emerald-400",
  },
  neutral: {
    bar: "bg-white/25",
    icon: "border-white/10 bg-white/5 text-[var(--text-secondary)]",
    meta: "text-[var(--text-muted)]",
  },
};

export function StatCard({
  label,
  value,
  meta,
  icon,
  accent = "lime",
  trend,
  onClick,
  className,
}: StatCardProps) {
  const styles = ACCENT_STYLES[accent];
  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-all duration-200",
        "hover:border-[#d4ff4f]/30 hover:-translate-y-0.5",
        onClick && "cursor-pointer",
        className
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 h-[2px] opacity-80", styles.bar)} />
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          {label}
        </span>
        {icon && (
          <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border", styles.icon)}>
            {icon}
          </div>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="text-3xl font-semibold tracking-[-0.05em] text-[var(--text-primary)] tabular-nums">
          {value}
        </span>
        {meta && (
          <span className={cn("font-mono text-[9.5px] uppercase tracking-wider whitespace-nowrap", styles.meta)}>
            {meta}
          </span>
        )}
      </div>
      {trend && <div className="mt-3">{trend}</div>}
    </div>
  );
}

export default StatCard;
