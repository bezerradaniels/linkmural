"use client";

import { useState } from "react";
import type { HorizontalRankDatum } from "@/lib/admin/dashboard-data";

export function AdminHorizontalRankCard({
  devices,
  sources,
  totalViews,
}: {
  devices: HorizontalRankDatum[];
  sources: HorizontalRankDatum[];
  totalViews: number;
}) {
  const [tab, setTab] = useState<"devices" | "sources">("devices");
  const rows = tab === "devices" ? devices : sources;

  return (
    <section className="flex flex-col justify-between rounded-[16px] border border-line/70 bg-surface p-4 shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold text-ink">
            {tab === "devices" ? "Dispositivos" : "Origens de cadastro"}
          </h2>

          <div className="inline-flex rounded-[10px] border border-line bg-paper p-0.5 text-[13px]">
            <button
              type="button"
              onClick={() => setTab("devices")}
              className={`inline-flex h-5 cursor-pointer items-center rounded-md px-2 leading-none font-medium transition-colors ${
                tab === "devices"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Aparelhos
            </button>
            <button
              type="button"
              onClick={() => setTab("sources")}
              className={`inline-flex h-5 cursor-pointer items-center rounded-md px-2 leading-none font-medium transition-colors ${
                tab === "sources"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Origens
            </button>
          </div>
        </div>

        <div className="mt-2.5 flex flex-col gap-2">
          {rows.length === 0 ? (
            <p className="py-6 text-center text-[15px] text-ink-muted">
              Sem registros neste período.
            </p>
          ) : (
            rows.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-[112px_1fr_60px] items-center gap-3"
              >
                <span className="truncate text-[15px] font-medium text-ink-soft">
                  {row.label}
                </span>
                <div className="h-2 w-full overflow-hidden rounded-full bg-paper">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(4, Math.min(100, row.pct))}%`,
                      backgroundColor: row.color,
                    }}
                  />
                </div>
                <span className="text-right text-[15px] font-semibold text-ink-muted tabular-nums">
                  {row.pct.toFixed(1)}%
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <p className="mt-3 text-[14px] text-ink-muted">
        Baseado em {totalViews.toLocaleString("pt-BR")} visitas no período
      </p>
    </section>
  );
}
