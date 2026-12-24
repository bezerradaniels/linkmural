"use client";

import Link from "next/link";
import type { PerformanceRowDatum } from "@/lib/admin/dashboard-data";
import { buildSmoothLinePath } from "@/lib/admin/svg-curve";

function miniSparkPath(series: number[], width: number, height: number): string {
  const safe = series.length >= 2 ? series : [0, ...series, 0];
  const max = Math.max(1, ...safe);
  const min = Math.min(0, ...safe);
  const span = Math.max(1, max - min);
  const points = safe.map((v, i) => {
    const x = (i / (safe.length - 1)) * width;
    const y = height - 2 - ((v - min) / span) * (height - 4);
    return { x, y };
  });
  return buildSmoothLinePath(points);
}

export function AdminPerformanceListCard({
  rows,
}: {
  rows: PerformanceRowDatum[];
}) {
  return (
    <section className="flex flex-col justify-between rounded-[10px] border border-line bg-surface p-3 shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold text-ink">
            Resumo da base
          </h2>
          <Link
            href="/admin/empresas"
            className="inline-flex h-7 items-center rounded-lg border border-line-strong bg-surface px-2.5 text-[14px] font-medium text-ink-soft transition-colors hover:bg-paper"
          >
            Ver todos
          </Link>
        </div>

        <div className="mt-2 grid grid-cols-[1fr_auto_auto] items-center gap-2 border-b border-line pb-1 text-[12px] font-semibold tracking-wider text-ink-muted uppercase">
          <span>Categoria</span>
          <span className="text-right">Total / %</span>
          <span className="w-12 text-right">Tendência</span>
        </div>

        <div className="divide-y divide-line">
          {rows.map((row) => {
            const path = miniSparkPath(row.series, 48, 18);
            const stroke = row.trendPositive
              ? "var(--positive)"
              : "var(--negative)";
            return (
              <Link
                key={row.id}
                href={row.href}
                className="grid grid-cols-[1fr_auto_auto] items-center gap-2 py-1.5 transition-colors hover:bg-paper"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="grid size-6 shrink-0 place-items-center rounded-md text-[10px] font-bold"
                    style={{ backgroundColor: row.bgTint, color: row.color }}
                  >
                    {row.label.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium text-ink">
                      {row.label}
                    </p>
                    <p className="truncate text-[13px] font-medium text-ink-muted">
                      {row.sublabel}
                    </p>
                  </div>
                </div>

                <span className="text-[15px] font-semibold text-ink tabular-nums">
                  {row.metric}
                </span>

                <svg
                  viewBox="0 0 48 18"
                  className="h-4.5 w-12 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d={path}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            );
          })}
        </div>
      </div>

      <Link
        href="/admin/empresas"
        className="mt-2.5 inline-flex items-center gap-1 text-[14px] font-semibold text-accent-text hover:text-action-strong"
      >
        Ver todas as empresas →
      </Link>
    </section>
  );
}
