import * as React from "react";
import { cn } from "../../utils/cn";
import { Severity } from "../../types";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "primary" | "critical" | "high" | "medium" | "low" | "neutral" | "safe";
  severity?: Severity;
}

function Badge({ className, variant, severity, ...props }: BadgeProps) {
  let activeVariant: string = severity || variant || "default";

  if (activeVariant === "safe") {
    activeVariant = "low";
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.08em] transition-premium select-none whitespace-nowrap",
        {
          "border-[#d4ff4f]/40 bg-[#d4ff4f] text-[#080a0d] font-semibold": activeVariant === "default",
          "border-white/10 bg-white/5 text-[var(--text-secondary)]": activeVariant === "secondary",
          "border-[var(--border)] bg-transparent text-[var(--text-secondary)]": activeVariant === "outline",
          "border-[#d4ff4f]/30 bg-[#d4ff4f]/10 text-[#d4ff4f]": activeVariant === "primary",
          "border-red-500/30 bg-red-500/10 text-red-400": activeVariant === "critical",
          "border-amber-500/30 bg-amber-500/10 text-amber-400": activeVariant === "high",
          "border-yellow-500/30 bg-yellow-500/10 text-yellow-300": activeVariant === "medium",
          "border-emerald-500/30 bg-emerald-500/10 text-emerald-400": activeVariant === "low",
          "border-white/10 bg-white/[0.04] text-[var(--text-muted)]": activeVariant === "neutral",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };
export default Badge;
