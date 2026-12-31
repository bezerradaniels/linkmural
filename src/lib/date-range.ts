/*
 * Date range of the panel home. Days are plain "YYYY-MM-DD" strings in the
 * São Paulo calendar, the same one page_stats_daily counts in.
 */

export type RangePreset =
  "hoje" | "ontem" | "7d" | "14d" | "30d" | "mes" | "mes-passado" | "90d";

export type DateRange = {
  from: string;
  to: string;
  /** null when the dates were picked in the calendar. */
  preset: RangePreset | null;
};

export const DEFAULT_PRESET: RangePreset = "30d";

export const PRESET_LABELS: Record<RangePreset, string> = {
  hoje: "Hoje",
  ontem: "Ontem",
  "7d": "7 dias",
  "14d": "14 dias",
  "30d": "30 dias",
  mes: "Este mês",
  "mes-passado": "Mês passado",
  "90d": "90 dias",
};

const MONTHS_SHORT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Days of history each plan can see, the same as in Métricas. */
export function historyDays(plan: "free" | "pro"): number {
  return plan === "free" ? 30 : 90;
}

export function presetsFor(plan: "free" | "pro"): RangePreset[] {
  const free: RangePreset[] = ["hoje", "ontem", "7d", "14d", "30d"];
  return plan === "free" ? free : [...free, "mes", "mes-passado", "90d"];
}

export function todayInSaoPaulo(nowMs = Date.now()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date(nowMs));
}

export function isIsoDay(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DAY.test(value)) return false;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(ms) && new Date(ms).toISOString().startsWith(value);
}

export function addDays(iso: string, delta: number): string {
  const ms = Date.parse(`${iso}T00:00:00Z`) + delta * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

/** Instant a São Paulo day begins (UTC-3 all year: no daylight saving since 2019). */
export function dayStartIso(iso: string): string {
  return new Date(`${iso}T00:00:00-03:00`).toISOString();
}

/** Query string that keeps the range when moving between screens. */
export function rangeQuery({ from, to, preset }: DateRange): string {
  if (preset === DEFAULT_PRESET) return "";
  return preset ? `?periodo=${preset}` : `?de=${from}&ate=${to}`;
}

/** Days in the range, both ends included. */
export function rangeLength({ from, to }: { from: string; to: string }) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;
}

/** First day of the month `delta` months away from `iso`. */
export function monthStart(iso: string, delta = 0): string {
  const [y, m] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 10);
}

export function presetRange(preset: RangePreset, today: string): DateRange {
  const lastDays = (n: number) => ({
    from: addDays(today, 1 - n),
    to: today,
    preset,
  });
  switch (preset) {
    case "hoje":
      return lastDays(1);
    case "ontem":
      return { from: addDays(today, -1), to: addDays(today, -1), preset };
    case "7d":
      return lastDays(7);
    case "14d":
      return lastDays(14);
    case "30d":
      return lastDays(30);
    case "90d":
      return lastDays(90);
    case "mes":
      return { from: monthStart(today), to: today, preset };
    case "mes-passado":
      return {
        from: monthStart(today, -1),
        to: addDays(monthStart(today), -1),
        preset,
      };
  }
}

/** Reads the range from the URL, kept inside what the plan can see. */
export function resolveRange(
  params: { periodo?: unknown; de?: unknown; ate?: unknown },
  today: string,
  plan: "free" | "pro",
): DateRange {
  const { periodo, de, ate } = params;
  const preset = presetsFor(plan).find((p) => p === periodo);
  if (preset) return presetRange(preset, today);

  const min = addDays(today, 1 - historyDays(plan));
  if (isIsoDay(de) && isIsoDay(ate)) {
    const [start, end] = de <= ate ? [de, ate] : [ate, de];
    if (end >= min && start <= today) {
      return {
        from: start < min ? min : start,
        to: end > today ? today : end,
        preset: null,
      };
    }
  }
  return presetRange(DEFAULT_PRESET, today);
}

/** "18 dez" */
export function formatDay(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS_SHORT[m - 1]}`;
}

/** "31 dez", "18 a 31 dez" or "28 nov a 4 dez" */
export function formatRange(from: string, to: string): string {
  if (from === to) return formatDay(to);
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  return `${sameMonth ? Number(from.slice(8)) : formatDay(from)} a ${formatDay(to)}`;
}

export type DayStats = { day: string; views: number; clicks: number };

export type DailyPoint = DayStats & { label: string };

/** Above a month, one point per week (counted from the end) so bars stay readable. */
export function groupForChart(days: DayStats[]): DailyPoint[] {
  const size = days.length > 31 ? 7 : 1;
  const out: DailyPoint[] = [];
  for (let end = days.length; end > 0; end -= size) {
    const chunk = days.slice(Math.max(0, end - size), end);
    out.unshift({
      day: chunk[0].day,
      label: formatRange(chunk[0].day, chunk[chunk.length - 1].day),
      views: chunk.reduce((sum, d) => sum + d.views, 0),
      clicks: chunk.reduce((sum, d) => sum + d.clicks, 0),
    });
  }
  return out;
}
