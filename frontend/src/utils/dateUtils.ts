/**
 * Date & IST formatting utilities for ASTRA.AI.
 *
 * Demo/mock timestamps are deterministically generated within the
 * current sprint window: Dec 21, 2026 – Dec 27, 2026 (IST),
 * capped before the current moment (Dec 26, 2026 23:12 IST)
 * so no demo timestamp ever appears in the future.
 *
 * Real backend/database timestamps are always preserved verbatim and only formatted for IST display.
 */

const IST_TIMEZONE = "Asia/Kolkata";

// Current cycle window: Dec 21, 2026 00:00 IST -> Dec 26, 2026 23:00 IST (never in the future)
export const DEMO_WEEK_START_MS = new Date("2026-12-21T00:00:00+05:30").getTime();
export const DEMO_WEEK_CAP_MS = new Date("2026-12-26T23:00:00+05:30").getTime();

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/**
 * Generates a stable, realistic ISO timestamp within Dec 21–26, 2026 (IST)
 * using a deterministic seed so dates stay consistent across re-renders.
 */
export function getDemoWeekTimestamp(seed: string): string {
  const span = DEMO_WEEK_CAP_MS - DEMO_WEEK_START_MS;
  const offset = hashSeed(seed) % span;
  return new Date(DEMO_WEEK_START_MS + offset).toISOString();
}

/**
 * Generates a stable YYYY-MM-DD string in IST within Dec 21–26, 2026.
 */
export function getDemoWeekDate(seed: string): string {
  const iso = getDemoWeekTimestamp(seed);
  return formatISTDateISO(iso);
}

export function formatISTDateISO(input: string | number | Date): string {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return String(input);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatISTTime(input: string | number | Date): string {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return String(input);
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: IST_TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date) + " IST"
  );
}

export function formatISTDateTime(input: string | number | Date): string {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return String(input);
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: IST_TIMEZONE,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date) + " IST"
  );
}

export function formatISTShortDate(input: string | number | Date): string {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return String(input);
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    day: "2-digit",
    month: "short",
  }).format(date);
}

export function formatRelativeIST(input: string | number | Date): string {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return String(input);

  const now = Date.now();
  const diffMs = now - date.getTime();
  if (diffMs < 0) return formatISTDateTime(date);

  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;

  const todayStr = formatISTDateISO(now);
  const yesterdayStr = formatISTDateISO(now - 86_400_000);
  const dateStr = formatISTDateISO(date);

  if (dateStr === todayStr) return `Today, ${formatISTTime(date)}`;
  if (dateStr === yesterdayStr) return `Yesterday, ${formatISTTime(date)}`;

  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return formatISTShortDate(date);
}
