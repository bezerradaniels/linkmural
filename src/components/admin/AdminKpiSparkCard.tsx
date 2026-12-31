"use client";

import { useId } from "react";
import { adminSurface } from "@/components/admin/AdminLayout";
import { cx } from "@/components/ui";
import type { KpiSparkData } from "@/lib/admin/dashboard-data";
import { buildSmoothLinePath } from "@/lib/admin/svg-curve";

function buildSparkPaths(series: number[], width: number, height: number) {
  const safe = series.length >= 2 ? series : [0, ...series, 0];
  const max = Math.max(1, ...safe);
  const min = Math.min(0, ...safe);
  const span = Math.max(1, max - min);
  const padY = 4;

  const points = safe.map((v, i) => {
    const x = (i / (safe.length - 1)) * width;
    const y = height - padY - ((v - min) / span) * (height - padY * 2);
    return { x, y };
  });

  const line = buildSmoothLinePath(points);
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  return { line, area };
}

const DELTA_TONES = {
  good: "text-positive",
  bad: "text-negative",
  neutral: "text-ink-muted",
};

const DELTA_WORDS = { up: "subiu", down: "caiu", flat: "" };

export function AdminKpiSparkCard({ item }: { item: KpiSparkData }) {
  const gradId = useId();
  const spark = item.series ? buildSparkPaths(item.series, 200, 36) : null;

  return (
    <div
      className={cx(
        adminSurface,
        "flex min-h-[126px] flex-col justify-between overflow-hidden pt-4",
      )}
    >
      <div className="px-4">
        <p className="truncate text-caption font-semibold text-ink">
          {item.label}
        </p>
        <p className="mt-3 font-display text-display-md leading-none tracking-[-0.03em] text-ink tabular-nums">
          {item.value}
        </p>
        <p className="mt-1.5 text-caption text-ink-muted">
          {item.delta && (
            <span
              className={cx(
                "font-semibold tabular-nums",
                DELTA_TONES[item.delta.tone],
              )}
            >
              {DELTA_WORDS[item.delta.direction] && (
                <>
                  <span aria-hidden>
                    {item.delta.direction === "up" ? "↑" : "↓"}{" "}
                  </span>
                  <span className="sr-only">
                    {DELTA_WORDS[item.delta.direction]}{" "}
                  </span>
                </>
              )}
              {item.delta.text}{" "}
            </span>
          )}
          {item.compareLabel}
        </p>
      </div>

      {spark && (
        <svg
          viewBox="0 0 200 36"
          preserveAspectRatio="none"
          className="mt-2 h-8 w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={item.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={item.color} stopOpacity="0.01" />
            </linearGradient>
          </defs>
          <path d={spark.area} fill={`url(#${gradId})`} />
          <path
            d={spark.line}
            fill="none"
            stroke={item.color}
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}
