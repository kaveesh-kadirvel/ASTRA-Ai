import * as React from "react";
import { ShieldAlert } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "./Button";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  className,
  title,
  description,
  actionLabel,
  onAction,
  icon = <ShieldAlert className="h-6 w-6 text-[#d4ff4f]" />,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-secondary)] p-8 text-center",
        className
      )}
      {...props}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4ff4f]/20 bg-[#d4ff4f]/5">
        {icon}
      </div>
      <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]">
        {title}
      </h4>
      <p className="mt-2 max-w-[320px] text-xs leading-relaxed text-[var(--text-muted)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="cyber" size="sm" onClick={onAction} className="mt-5 font-mono text-[10px] uppercase tracking-wider">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
