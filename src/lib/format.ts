import type { EventStatus } from "./types";

const dateFmt = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const monthDayFmt = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
});

const utcMonthDayFmt = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** "24 Sep" for a date-only ISO string, immune to the viewer's timezone. */
export function formatMonthDay(isoDate: string): string {
  return utcMonthDayFmt.format(new Date(isoDate));
}

/** "24 Sep 2026" for a single day, "24–25 Sep 2026" for a multi-day range. */
export function formatDateRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const sameDay = start.toDateString() === end.toDateString();
  if (sameDay) return dateFmt.format(start);
  const sameMonth =
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return `${start.getDate()}–${dateFmt.format(end)}`;
  }
  return `${monthDayFmt.format(start)} – ${dateFmt.format(end)}`;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en").format(n);
}

/** Status → text color, for the editorial mono status label + its dot. */
export const statusTextClass: Record<EventStatus, string> = {
  live: "text-chart-1",
  upcoming: "text-chart-2",
  ended: "text-muted-foreground",
  draft: "text-chart-4",
};

/** Accent (1-5) → solid chart color, for ticket accent bars/rules. */
export const accentBar: Record<number, string> = {
  1: "bg-chart-1",
  2: "bg-chart-2",
  3: "bg-chart-3",
  4: "bg-chart-4",
  5: "bg-chart-5",
};

export const accentText: Record<number, string> = {
  1: "text-chart-1",
  2: "text-chart-2",
  3: "text-chart-3",
  4: "text-chart-4",
  5: "text-chart-5",
};

/**
 * Accent (1-5) → cover gradient classes. Written out in full because Tailwind
 * can't generate class names from interpolated values.
 */
export const accentCover: Record<number, string> = {
  1: "from-chart-1/25 to-chart-1/5",
  2: "from-chart-2/25 to-chart-2/5",
  3: "from-chart-3/25 to-chart-3/5",
  4: "from-chart-4/25 to-chart-4/5",
  5: "from-chart-5/25 to-chart-5/5",
};

/** Accent (1-5) → left rule on schedule session cards. */
export const accentBorderL: Record<number, string> = {
  1: "border-l-chart-1",
  2: "border-l-chart-2",
  3: "border-l-chart-3",
  4: "border-l-chart-4",
  5: "border-l-chart-5",
};

export const accentAvatar: Record<number, string> = {
  1: "bg-chart-1/20 text-chart-1",
  2: "bg-chart-2/20 text-chart-2",
  3: "bg-chart-3/20 text-chart-3",
  4: "bg-chart-4/20 text-chart-4",
  5: "bg-chart-5/20 text-chart-5",
};

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
