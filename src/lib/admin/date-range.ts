import {
  addDays,
  formatRange,
  isIsoDay,
  presetRange,
  rangeLength,
  type RangePreset,
} from "@/lib/date-range";

export const SAO_PAULO_TZ = "America/Sao_Paulo";

/** The overview compares with the period before, so ranges stop here. */
export const MAX_RANGE_DAYS = 180;

/** Period choices of the overview. Keys are the ones already used in the URL. */
export const ADMIN_PRESETS: {
  key: string;
  range: RangePreset;
  label: string;
  /** Used inside a sentence and in card subtitles. */
  long: string;
}[] = [
  { key: "today", range: "hoje", label: "Hoje", long: "Hoje" },
  { key: "yesterday", range: "ontem", label: "Ontem", long: "Ontem" },
  { key: "last_7d", range: "7d", label: "7 dias", long: "Últimos 7 dias" },
  { key: "last_14d", range: "14d", label: "14 dias", long: "Últimos 14 dias" },
  { key: "last_30d", range: "30d", label: "30 dias", long: "Últimos 30 dias" },
  { key: "this_month", range: "mes", label: "Este mês", long: "Este mês" },
  {
    key: "last_month",
    range: "mes-passado",
    label: "Mês passado",
    long: "Mês passado",
  },
  { key: "last_90d", range: "90d", label: "90 dias", long: "Últimos 90 dias" },
];

export const DEFAULT_ADMIN_PRESET = "last_14d";

const dayKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: SAO_PAULO_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** "2026-12-31": the São Paulo day of an instant. */
export function spDateKey(date: Date): string {
  return dayKey.format(date);
}

export type AdminDateRange = {
  fromKey: string;
  toKey: string;
  prevFromKey: string;
  prevToKey: string;
  /** null when the days were picked in the calendar. */
  preset: string | null;
  rangeLabel: string;
  prevRangeLabel: string;
  daysCount: number;
};

/**
 * Reads the period from the URL. A preset is worked out again from today, so a
 * saved "Últimos 7 dias" link never shows old days. Longer ranges keep their
 * last MAX_RANGE_DAYS days.
 */
export function parseAdminDateRange(
  params: { from?: string; to?: string; preset?: string },
  today = spDateKey(new Date()),
): AdminDateRange {
  const known = ADMIN_PRESETS.find((p) => p.key === params.preset);
  let from: string;
  let to: string;
  let preset = known ?? null;

  if (!known && isIsoDay(params.from) && isIsoDay(params.to)) {
    [from, to] = [params.from, params.to].sort();
    if (to > today) to = today;
    if (from > to) from = to;
    if (rangeLength({ from, to }) > MAX_RANGE_DAYS)
      from = addDays(to, 1 - MAX_RANGE_DAYS);
  } else {
    preset =
      known ?? ADMIN_PRESETS.find((p) => p.key === DEFAULT_ADMIN_PRESET)!;
    ({ from, to } = presetRange(preset.range, today));
  }

  const daysCount = rangeLength({ from, to });
  const prevToKey = addDays(from, -1);
  const prevFromKey = addDays(prevToKey, 1 - daysCount);

  return {
    fromKey: from,
    toKey: to,
    prevFromKey,
    prevToKey,
    preset: preset?.key ?? null,
    rangeLabel: preset?.long ?? formatRange(from, to),
    prevRangeLabel: formatRange(prevFromKey, prevToKey),
    daysCount,
  };
}
