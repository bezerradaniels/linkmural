"use client";

import { useState } from "react";
import { cx, fieldClasses, Icon } from "@/components/ui";
import { AdminCardTitle, adminCard } from "@/components/admin/AdminLayout";
import type { DailyTrendPoint } from "@/lib/admin/dashboard-data";
import { integerTicks } from "@/lib/admin/chart-scale";
import { buildSmoothLinePath } from "@/lib/admin/svg-curve";

type Mode = "traffic" | "growth";

export function AdminTrendLinesCard({ series }: { series: DailyTrendPoint[] }) {
  const [mode, setMode] = useState<Mode>("traffic");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const primaryKey = mode === "traffic" ? "views" : "signups";
  const secondaryKey = mode === "traffic" ? "clicks" : "published";
  const primaryLabel = mode === "traffic" ? "Visitas" : "Novas contas";
  const secondaryLabel = mode === "traffic" ? "Cliques" : "Publicações";

  const tickValues = integerTicks(
    Math.max(0, ...series.map((d) => Math.max(d[primaryKey], d[secondaryKey]))),
  );
  const maxVal = tickValues[tickValues.length - 1];

  const w = 480;
  const h = 220;
  const padL = 32;
  const padR = 12;
  const padT = 12;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  // Each day owns its slice, so long periods still point at the right day.
  const dayW = plotW / Math.max(1, series.length - 1);

  function toCoords(key: "views" | "clicks" | "signups" | "published") {
    return series.map((d, i) => {
      const x =
        series.length <= 1
          ? padL + plotW / 2
          : padL + (i / (series.length - 1)) * plotW;
      const y = padT + plotH - (d[key] / maxVal) * plotH;
      return { x, y, val: d[key], label: d.label };
    });
  }

  const p1 = toCoords(primaryKey);
  const p2 = toCoords(secondaryKey);
  const line1 = buildSmoothLinePath(p1);
  const line2 = buildSmoothLinePath(p2);

  const ticks = tickValues.map((val) => ({
    y: padT + plotH - (val / maxVal) * plotH,
    val,
  }));

  const xLabelStep = Math.max(1, Math.ceil(series.length / 6));
  const total = (key: typeof primaryKey | typeof secondaryKey) =>
    series.reduce((sum, d) => sum + d[key], 0);
  const best = series.reduce<DailyTrendPoint | null>(
    (top, d) => (d[primaryKey] > (top?.[primaryKey] ?? 0) ? d : top),
    null,
  );
  const summary = [
    `${primaryLabel}: ${total(primaryKey).toLocaleString("pt-BR")} no período.`,
    `${secondaryLabel}: ${total(secondaryKey).toLocaleString("pt-BR")}.`,
    best &&
      `Melhor dia: ${best.label}, com ${best[primaryKey].toLocaleString("pt-BR")}.`,
  ]
    .filter(Boolean)
    .join(" ");
  const hovered = hoverIdx !== null ? series[hoverIdx] : null;

  return (
    <section className={cx(adminCard, "justify-between")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AdminCardTitle>Tendência no período</AdminCardTitle>

        <div>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as Mode)}
            aria-label="Selecionar métrica do gráfico"
            className={cx(fieldClasses, "h-11 cursor-pointer font-medium")}
          >
            <option value="traffic">Visitas e cliques</option>
            <option value="growth">Contas e publicações</option>
          </select>
        </div>
      </div>

      <div className="relative">
        {hovered && (
          <div className="pointer-events-none absolute top-0 right-2 z-10 rounded-[10px] border border-line bg-surface px-2.5 py-1.5 text-caption font-medium shadow-sm">
            <p className="font-semibold text-ink">{hovered.label}</p>
            <p className="text-ink-muted">
              {primaryLabel}: {hovered[primaryKey].toLocaleString("pt-BR")}
            </p>
            <p className="text-ink-muted">
              {secondaryLabel}: {hovered[secondaryKey].toLocaleString("pt-BR")}
            </p>
          </div>
        )}

        <svg
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label={summary}
          className="h-auto max-h-56 w-full"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {ticks.map((t, i) => (
            <g key={i}>
              <line
                x1={padL}
                x2={w - padR}
                y1={t.y}
                y2={t.y}
                stroke="var(--line)"
                strokeWidth={1}
              />
              <text
                x={padL - 6}
                y={t.y + 3}
                textAnchor="end"
                className="fill-ink-muted text-caption"
              >
                {t.val.toLocaleString("pt-BR")}
              </text>
            </g>
          ))}

          {series.map((d, i) => {
            const last = series.length - 1;
            // The last day always shows; its neighbours give way to it.
            if (i !== last && (i % xLabelStep !== 0 || last - i < xLabelStep))
              return null;
            const x =
              series.length <= 1
                ? padL + plotW / 2
                : padL + (i / (series.length - 1)) * plotW;
            return (
              <text
                key={d.date}
                x={x}
                y={h - 4}
                textAnchor={series.length > 1 && i === last ? "end" : "middle"}
                className="fill-ink-muted text-caption"
              >
                {d.label}
              </text>
            );
          })}

          {line1 && (
            <path
              d={line1}
              fill="none"
              stroke="var(--action)"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {line2 && (
            <path
              d={line2}
              fill="none"
              stroke="var(--ink)"
              strokeWidth={2}
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {p1.map((pt, i) => (
            <g key={i} onMouseEnter={() => setHoverIdx(i)}>
              <rect
                x={pt.x - dayW / 2}
                y={padT}
                width={dayW}
                height={plotH}
                fill="transparent"
                className="cursor-pointer"
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={hoverIdx === i ? 3.5 : 2.2}
                fill="var(--action)"
                stroke="var(--surface)"
                strokeWidth={1}
              />
              <circle
                cx={p2[i].x}
                cy={p2[i].y}
                r={hoverIdx === i ? 3.5 : 2.2}
                fill="var(--ink)"
                stroke="var(--surface)"
                strokeWidth={1}
              />
            </g>
          ))}
        </svg>
      </div>

      <div className="flex items-center gap-4 text-small text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="w-5 border-t-2 border-action" />
          {primaryLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="w-5 border-t-2 border-dashed border-ink"
          />
          {secondaryLabel}
        </span>
      </div>

      <p className="text-small text-ink-muted">{summary}</p>

      <details className="group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-small font-semibold text-ink [&::-webkit-details-marker]:hidden">
          <Icon
            name="chevron"
            size={14}
            className="transition-transform group-open:rotate-90"
          />
          Ver dia a dia
        </summary>
        <div
          role="region"
          aria-label="Valores por dia"
          tabIndex={0}
          className="max-h-64 overflow-y-auto"
        >
          <table className="w-full text-left text-small tabular-nums">
            <thead>
              <tr className="border-b border-line text-caption text-ink-muted">
                <th scope="col" className="py-2 font-semibold">
                  Dia
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  {primaryLabel}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">
                  {secondaryLabel}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {series.map((d) => (
                <tr key={d.date}>
                  <th scope="row" className="py-2 font-medium text-ink">
                    {d.label}
                  </th>
                  <td className="py-2 text-right">
                    {d[primaryKey].toLocaleString("pt-BR")}
                  </td>
                  <td className="py-2 pr-3 text-right">
                    {d[secondaryKey].toLocaleString("pt-BR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
