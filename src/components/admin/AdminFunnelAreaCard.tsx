"use client";

import Link from "next/link";
import { useId } from "react";
import { buttonClasses, cx } from "@/components/ui";
import { AdminCardTitle, adminCard } from "@/components/admin/AdminLayout";
import type { FunnelStepDatum } from "@/lib/admin/dashboard-data";
import { formatPercent } from "@/lib/admin/format";

export function AdminFunnelAreaCard({
  steps,
  rangeLabel,
  overallConversionPct,
  totalDropOffs,
  biggestDropLabel,
  opportunityStep,
  opportunityHref,
}: {
  steps: FunnelStepDatum[];
  rangeLabel: string;
  overallConversionPct: number;
  totalDropOffs: number;
  biggestDropLabel: string;
  opportunityStep: string;
  opportunityHref: string;
}) {
  const gradId = useId();
  const maxCount = Math.max(1, ...steps.map((s) => s.count));

  // Same height for the bars and the area behind them. Zero is drawn as zero.
  const stepPcts = steps.map((s) =>
    s.count === 0 ? 0 : Math.max(2, Math.round((s.count / maxCount) * 100)),
  );

  // Build smooth area path behind the stepped bars using the exact same Y coordinates
  const svgW = 800;
  const svgH = 96;
  const colW = svgW / Math.max(1, steps.length);
  const areaPoints = stepPcts.map((pct, idx) => {
    const x = idx * colW + 24;
    const y = svgH * (1 - pct / 100);
    return { x, y };
  });

  const areaPath =
    areaPoints.length > 0
      ? [
          `M 0 ${areaPoints[0].y.toFixed(1)}`,
          `L ${areaPoints[0].x.toFixed(1)} ${areaPoints[0].y.toFixed(1)}`,
          ...areaPoints.slice(1).map((p, i) => {
            const prev = areaPoints[i];
            const cx = ((prev.x + p.x) / 2).toFixed(1);
            return `C ${cx} ${prev.y.toFixed(1)}, ${cx} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
          }),
          `L ${svgW} ${areaPoints[areaPoints.length - 1].y.toFixed(1)}`,
          `L ${svgW} ${svgH}`,
          `L 0 ${svgH} Z`,
        ].join(" ")
      : "";

  return (
    <section className={cx(adminCard, "justify-between")}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <AdminCardTitle>Funil de ativação</AdminCardTitle>
          <p className="mt-0.5 text-caption text-ink-muted">{rangeLabel}</p>
        </div>

        <Link
          href={opportunityHref}
          className={buttonClasses({ variant: "outline" })}
        >
          Ver contas
        </Link>
      </div>

      {/* Phones: one line per step, so no name is cut */}
      <ul className="m-0 flex list-none flex-col gap-3 p-0 sm:hidden">
        {steps.map((step, idx) => (
          <li key={step.key}>
            <p className="flex items-baseline justify-between gap-3 text-small text-ink">
              <span>{step.shortLabel}</span>
              <span className="font-semibold whitespace-nowrap tabular-nums">
                {step.count.toLocaleString("pt-BR")}{" "}
                <span className="font-medium text-ink-muted">
                  ({formatPercent(step.pctOfTop)})
                </span>
              </span>
            </p>
            <span
              aria-hidden
              className="mt-1.5 block h-2 overflow-hidden rounded-[4px] bg-line"
            >
              <span
                className="block h-full rounded-[4px] bg-action"
                style={{ width: `${stepPcts[idx]}%` }}
              />
            </span>
          </li>
        ))}
      </ul>

      {/* Step headers */}
      <div
        className="hidden gap-3 sm:grid"
        style={{
          gridTemplateColumns: `repeat(${Math.max(1, steps.length)}, minmax(0, 1fr))`,
        }}
      >
        {steps.map((step, i) => (
          <div
            key={step.key}
            className={`min-w-0 ${i > 0 ? "border-l border-line pl-3" : ""}`}
          >
            <p className="truncate text-caption text-ink-muted">
              {step.shortLabel}
            </p>
            <p className="mt-0.5 font-display text-title tracking-[-0.03em] text-ink tabular-nums sm:text-display-md">
              {step.count.toLocaleString("pt-BR")}
            </p>
            <p className="text-caption font-medium text-ink-muted tabular-nums">
              {formatPercent(step.pctOfTop)}
            </p>
          </div>
        ))}
      </div>

      {/* Stepped bars + continuous area ribbon */}
      <div
        className="relative h-28 w-full overflow-hidden max-sm:hidden"
        aria-hidden
      >
        {steps[0]?.count === 0 && (
          <p className="absolute inset-0 grid place-items-center text-small text-ink-muted">
            Sem cadastros no período
          </p>
        )}
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
              <stop offset="55%" stopColor="var(--accent)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        </svg>

        <div
          className="relative z-10 grid h-full items-end gap-3"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, steps.length)}, minmax(0, 1fr))`,
          }}
        >
          {steps.map((step, idx) => {
            const pct = stepPcts[idx];
            return (
              <div key={step.key} className="flex h-full items-end">
                <div
                  className="w-11 rounded-t-[6px] bg-action transition-all duration-300 sm:w-14"
                  style={{
                    height: `${pct}%`,
                  }}
                  title={`${step.label}: ${step.count.toLocaleString("pt-BR")} (${formatPercent(step.pctOfTop)})`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary footer */}
      <div className="grid grid-cols-2 gap-3.5 border-t border-line pt-4 sm:grid-cols-4">
        <div>
          <p className="text-caption text-ink-muted">Conversão geral</p>
          <p className="mt-0.5 text-body font-semibold text-accent-text tabular-nums">
            {formatPercent(overallConversionPct)}
          </p>
        </div>
        <div className="sm:border-l sm:border-line sm:pl-3.5">
          <p className="text-caption text-ink-muted">Não assinaram</p>
          <p className="mt-0.5 text-body font-semibold text-ink tabular-nums">
            {totalDropOffs.toLocaleString("pt-BR")}
          </p>
        </div>
        <div className="sm:border-l sm:border-line sm:pl-3.5">
          <p className="text-caption text-ink-muted">Maior queda</p>
          <p
            className={cx(
              "mt-0.5 text-small font-semibold",
              totalDropOffs > 0 ? "text-negative" : "text-ink",
            )}
          >
            {biggestDropLabel}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 sm:border-l sm:border-line sm:pl-3.5">
          <div className="min-w-0">
            <p className="text-caption text-ink-muted">Oportunidade</p>
            <p className="mt-0.5 text-small font-semibold text-ink">
              {opportunityStep}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
