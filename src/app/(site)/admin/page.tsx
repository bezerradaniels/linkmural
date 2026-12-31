import { AdminFunnelAreaCard } from "@/components/admin/AdminFunnelAreaCard";
import { AdminHorizontalRankCard } from "@/components/admin/AdminHorizontalRankCard";
import { AdminInsightsCard } from "@/components/admin/AdminInsightsCard";
import { AdminKpiSparkCard } from "@/components/admin/AdminKpiSparkCard";
import { AdminPerformanceListCard } from "@/components/admin/AdminPerformanceListCard";
import { AdminTrendLinesCard } from "@/components/admin/AdminTrendLinesCard";
import { AdminPageHeader } from "@/components/admin/AdminLayout";
import { Alert } from "@/components/ui";
import { getAdminDashboardData } from "@/lib/admin/dashboard-data";
import { parseAdminDateRange } from "@/lib/admin/date-range";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; preset?: string }>;
}) {
  const params = await searchParams;
  const range = parseAdminDateRange(params);
  const data = await getAdminDashboardData(range);

  return (
    <div className="flex flex-col gap-5">
      {/* Page Title */}
      <AdminPageHeader title="Visão geral">
        Analise a ativação, receita e engajamento do Linkmural em{" "}
        <span className="font-semibold text-ink-soft">
          {data.range.rangeLabel.toLowerCase()}
        </span>
        .
      </AdminPageHeader>

      {data.totals.truncated && (
        <Alert tone="warning" title="Os números estão incompletos">
          Há registros demais neste período. Escolha um período menor.
        </Alert>
      )}

      {/* Row 1: 5 KPI Sparkline Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:max-xl:*:last:col-span-2 xl:grid-cols-5">
        {data.kpis.map((kpi) => (
          <AdminKpiSparkCard key={kpi.id} item={kpi} />
        ))}
      </div>

      {/* Row 2: Hero Funnel + Performance / Base List */}
      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <AdminFunnelAreaCard
          steps={data.funnel.steps}
          rangeLabel={data.range.rangeLabel}
          overallConversionPct={data.funnel.overallConversionPct}
          totalDropOffs={data.funnel.totalDropOffs}
          biggestDropLabel={data.funnel.biggestDropLabel}
          opportunityStep={data.funnel.opportunityStep}
          opportunityHref={data.funnel.opportunityHref}
        />

        <AdminPerformanceListCard rows={data.performanceRows} />
      </div>

      {/* Row 3: Trend Lines + Insights + Devices/Sources */}
      <div className="grid grid-cols-1 gap-3.5 lg:max-xl:grid-cols-2 lg:max-xl:*:first:col-span-2 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <AdminTrendLinesCard series={data.dailySeries} />

        <AdminInsightsCard insights={data.insights} />

        <AdminHorizontalRankCard
          devices={data.deviceBreakdown}
          sources={data.sourceBreakdown}
        />
      </div>
    </div>
  );
}
