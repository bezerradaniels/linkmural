"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { RangeDialog } from "@/components/app/RangeDialog";
import {
  addDays,
  DEFAULT_PRESET,
  formatRange,
  historyDays,
  PRESET_LABELS,
  presetsFor,
  type DateRange,
} from "@/lib/date-range";

/** Period of the home cards and chart, kept in the URL. */
export function DateRangePicker({
  range,
  today,
  plan,
}: {
  range: DateRange;
  today: string;
  plan: "free" | "pro";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  function go(query: string) {
    startTransition(() =>
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      }),
    );
  }

  return (
    <RangeDialog
      range={range}
      label={
        range.preset
          ? PRESET_LABELS[range.preset]
          : formatRange(range.from, range.to)
      }
      shortcuts={presetsFor(plan).map((preset) => ({
        key: preset,
        label: PRESET_LABELS[preset],
        active: range.preset === preset,
      }))}
      min={addDays(today, 1 - historyDays(plan))}
      today={today}
      pending={pending}
      note={
        plan === "free" && (
          <Link
            href="/app/plano"
            className="font-semibold text-accent-text underline underline-offset-4"
          >
            Ver até 90 dias no Pro
          </Link>
        )
      }
      onShortcut={(key) => go(key === DEFAULT_PRESET ? "" : `periodo=${key}`)}
      onRange={(from, to) => go(`de=${from}&ate=${to}`)}
    />
  );
}
