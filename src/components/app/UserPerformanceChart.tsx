"use client";

import Link from "next/link";
import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { cx } from "@/components/ui";
import type { DailyPoint } from "@/lib/date-range";
import { deltaColor, formatMetricNumber } from "@/lib/panel-helpers";

/** One bar. Any value above zero stays visible next to a much larger one. */
function Bar({
  value,
  top,
  className,
}: {
  value: number;
  top: number;
  className: string;
}) {
  return (
    <span
      className={cx("max-w-3 flex-1 rounded-t-[4px]", className)}
      style={{ height: value > 0 ? `max(4px, ${(value / top) * 100}%)` : 0 }}
    />
  );
}

/** Series name with its color; the number shows only for a chosen day. */
function LegendItem({
  label,
  value,
  swatch,
}: {
  label: string;
  value: number | null;
  swatch: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <dt className="flex items-center gap-1.5 text-ink-muted">
        <span aria-hidden className={cx("size-2.5 rounded-[3px]", swatch)} />
        {label}
      </dt>
      <dd className="font-semibold text-ink tabular-nums">
        {value === null ? null : formatMetricNumber(value)}
      </dd>
    </div>
  );
}

/** Series name with its color, and the number for the period or chosen day. */
function Total({
  label,
  value,
  swatch,
  delta,
}: {
  label: string;
  value: number;
  swatch: string;
  delta?: string | null;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="flex items-center gap-1.5 text-caption text-ink-muted">
        <span aria-hidden className={cx("size-2.5 rounded-[3px]", swatch)} />
        {label}
      </dt>
      <dd className="font-display text-display-md leading-none tracking-[-0.03em] text-ink">
        {formatMetricNumber(value)}
        {delta && (
          <span
            className={cx(
              "ml-1.5 font-sans text-caption font-semibold tracking-normal tabular-nums",
              deltaColor(delta),
            )}
          >
            {delta}
          </span>
        )}
      </dd>
    </div>
  );
}

export function UserPerformanceChart({
  series: visible,
  title = "Desempenho",
  metricsHref,
  deltas,
  deltaNote,
  tall = false,
  compact = false,
}: {
  /** One point per day, or per week in long periods. */
  series: DailyPoint[];
  title?: string;
  /** Shows the link to the metrics screen. */
  metricsHref?: string;
  /** Change against the period before, beside each total. */
  deltas?: { views: string | null; clicks: string | null };
  /** What the change compares with. */
  deltaNote?: string;
  tall?: boolean;
  /** Leaves out the period totals, already shown beside the chart. */
  compact?: boolean;
}) {
  const [selected, setSelected] = useState<number | null>(null);

  const views = visible.reduce((sum, p) => sum + p.views, 0);
  const clicks = visible.reduce((sum, p) => sum + p.clicks, 0);
  const top = Math.max(1, ...visible.map((p) => Math.max(p.views, p.clicks)));
  const last = visible.length - 1;
  const isEmpty = views === 0 && clicks === 0;
  const point = selected === null ? null : (visible[selected] ?? null);
  const ticks = [...new Set([0, Math.floor(last / 2), last])];

  function dayAt(e: MouseEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - box.left) / box.width) * visible.length);
    return Math.min(last, Math.max(0, i));
  }

  function handleKey(e: KeyboardEvent<HTMLDivElement>) {
    const from = selected ?? last;
    if (e.key === "ArrowLeft") setSelected(Math.max(0, from - 1));
    else if (e.key === "ArrowRight") setSelected(Math.min(last, from + 1));
    else if (e.key === "Home") setSelected(0);
    else if (e.key === "End") setSelected(last);
    else if (e.key === "Escape") setSelected(null);
    else return;
    e.preventDefault();
  }

  return (
    <section
      style={{ animationDelay: "120ms" }}
      className="relative flex animate-rise flex-col gap-5 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface"
    >
      <div className="-my-2.5 flex min-h-11 items-center justify-between gap-3">
        <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {metricsHref && (
          <Link
            href={metricsHref}
            className="inline-flex min-h-11 items-center text-small font-semibold text-accent-text underline-offset-4 hover:underline"
          >
            Ver métricas
          </Link>
        )}
      </div>

      {isEmpty ? (
        <p className="rounded-[12px] bg-paper px-4 py-5 text-small text-ink-muted">
          Nenhuma visita neste período. Compartilhe seu link para acompanhar
          visitas e cliques aqui.
        </p>
      ) : (
        <>
          {compact ? (
            <div className="flex min-h-5 items-center justify-between gap-4 text-caption">
              <dl className="flex gap-5">
                <LegendItem
                  label="Visitas"
                  value={point?.views ?? null}
                  swatch="bg-action"
                />
                <LegendItem
                  label="Cliques"
                  value={point?.clicks ?? null}
                  swatch="bg-accent"
                />
              </dl>
              <span className="text-ink-muted">{point?.label}</span>
            </div>
          ) : (
            <div className="flex items-end justify-between gap-4">
              <dl className="flex gap-7">
                <Total
                  label="Visitas"
                  value={point ? point.views : views}
                  swatch="bg-action"
                  delta={point ? null : deltas?.views}
                />
                <Total
                  label="Cliques"
                  value={point ? point.clicks : clicks}
                  swatch="bg-accent"
                  delta={point ? null : deltas?.clicks}
                />
              </dl>
              <span className="text-caption text-ink-muted">
                {point
                  ? point.label
                  : (deltas?.views || deltas?.clicks) && deltaNote
                    ? deltaNote
                    : "Total do período"}
              </span>
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 pb-1 text-caption text-ink-muted tabular-nums">
              {formatMetricNumber(top)}
              <span aria-hidden className="h-px flex-1 bg-line" />
            </div>
            <div
              role="slider"
              tabIndex={0}
              aria-label="Dia do gráfico"
              aria-valuemin={1}
              aria-valuemax={visible.length}
              aria-valuenow={(selected ?? last) + 1}
              aria-valuetext={
                point
                  ? `${point.label}: ${point.views} visitas e ${point.clicks} cliques`
                  : `Total do período: ${views} visitas e ${clicks} cliques`
              }
              onKeyDown={handleKey}
              onBlur={() => setSelected(null)}
              onPointerMove={(e) => {
                if (e.pointerType === "mouse") setSelected(dayAt(e));
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setSelected(null);
              }}
              onClick={(e) => setSelected(dayAt(e))}
              className={cx(
                "flex cursor-pointer touch-pan-y border-b border-line-strong",
                tall ? "h-44 lg:h-52" : "h-32",
              )}
            >
              {visible.map((p, i) => (
                <span
                  key={p.day}
                  aria-hidden
                  className={cx(
                    "flex min-w-0 flex-1 items-end justify-center gap-0.5 rounded-t-[4px] px-px transition-opacity duration-(--duration-fast)",
                    selected === i && "bg-hover",
                    selected !== null && selected !== i && "opacity-45",
                  )}
                >
                  <Bar value={p.views} top={top} className="bg-action" />
                  <Bar value={p.clicks} top={top} className="bg-accent" />
                </span>
              ))}
            </div>
            <div
              aria-hidden
              className="relative mt-2 h-4 text-caption leading-4 text-ink-muted"
            >
              {ticks.map((i) => (
                <span
                  key={i}
                  className={cx(
                    "absolute whitespace-nowrap",
                    i === 0 && last > 0
                      ? "left-0"
                      : i === last && last > 0
                        ? "right-0"
                        : "-translate-x-1/2",
                  )}
                  style={
                    (i > 0 && i < last) || last === 0
                      ? { left: `${((i + 0.5) / visible.length) * 100}%` }
                      : undefined
                  }
                >
                  {visible[i]?.label}
                </span>
              ))}
            </div>
          </div>

          <table className="sr-only">
            <caption>Visitas e cliques no período</caption>
            <thead>
              <tr>
                <th scope="col">Dia</th>
                <th scope="col">Visitas</th>
                <th scope="col">Cliques</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.day}>
                  <th scope="row">{p.label}</th>
                  <td>{p.views}</td>
                  <td>{p.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
