import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../ui/Button";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Unable to load security telemetry",
  message = "The backend service timed out or returned an error. Your last cached data is preserved when available.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-red-500/25 bg-[var(--surface)] px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--text-muted)]">{message}</p>
      {onRetry && (
        <Button
          variant="cyber"
          size="sm"
          onClick={onRetry}
          className="mt-4 font-mono text-[10px] tracking-wider uppercase"
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          Retry Request
        </Button>
      )}
    </div>
  );
}

export default ErrorState;
