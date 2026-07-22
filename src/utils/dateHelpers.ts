export function toYmd(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function todayYmd(): string {
  return toYmd(new Date());
}

export function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day; // week starts Sunday
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfWeek(date: Date): Date {
  const start = startOfWeek(date);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

export function startOfYear(date: Date): Date {
  return new Date(date.getFullYear(), 0, 1);
}

export function endOfYear(date: Date): Date {
  return new Date(date.getFullYear(), 11, 31, 23, 59, 59, 999);
}

export type DateRangePreset = "day" | "week" | "month" | "year";

export function rangeForPreset(preset: DateRangePreset, reference = new Date()): { start: string; end: string } {
  switch (preset) {
    case "day":
      return { start: toYmd(reference), end: toYmd(reference) };
    case "week":
      return { start: toYmd(startOfWeek(reference)), end: toYmd(endOfWeek(reference)) };
    case "month":
      return { start: toYmd(startOfMonth(reference)), end: toYmd(endOfMonth(reference)) };
    case "year":
      return { start: toYmd(startOfYear(reference)), end: toYmd(endOfYear(reference)) };
  }
}

export function formatFriendlyDate(ymd: string): string {
  return new Date(`${ymd}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(iso: string | null): string {
  if (!iso) return "--:--";
  return new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}
