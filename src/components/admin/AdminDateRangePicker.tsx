"use client";

import { useSearchParams } from "next/navigation";
import { RangeDialog } from "@/components/app/RangeDialog";
import {
  ADMIN_PRESETS,
  DEFAULT_ADMIN_PRESET,
  MAX_RANGE_DAYS,
  parseAdminDateRange,
} from "@/lib/admin/date-range";
import { addDays, formatRange } from "@/lib/date-range";

/** How far back the calendar goes. */
const HISTORY_DAYS = 730;

/** Period of the overview, with the same calendar as the app panel. */
export function AdminDateRangePicker({
  todayIso,
  pending,
  onChange,
}: {
  todayIso: string;
  pending: boolean;
  /** Receives the query string of the new period. */
  onChange: (query: string) => void;
}) {
  const params = useSearchParams();
  const range = parseAdminDateRange(
    {
      from: params.get("from") ?? undefined,
      to: params.get("to") ?? undefined,
      preset: params.get("preset") ?? undefined,
    },
    todayIso,
  );

  return (
    <RangeDialog
      range={{ from: range.fromKey, to: range.toKey }}
      label={
        ADMIN_PRESETS.find((p) => p.key === range.preset)?.label ??
        formatRange(range.fromKey, range.toKey)
      }
      shortcuts={ADMIN_PRESETS.map((p) => ({
        key: p.key,
        label: p.label,
        active: p.key === range.preset,
      }))}
      min={addDays(todayIso, 1 - HISTORY_DAYS)}
      today={todayIso}
      maxDays={MAX_RANGE_DAYS}
      pending={pending}
      note={`Até ${MAX_RANGE_DAYS} dias por vez.`}
      onShortcut={(key) =>
        onChange(key === DEFAULT_ADMIN_PRESET ? "" : `preset=${key}`)
      }
      onRange={(from, to) => onChange(`from=${from}&to=${to}`)}
    />
  );
}
