import type { Metadata } from "next";
import { MetricsView } from "@/components/app/MetricsView";
import {
  addDays,
  dayStartIso,
  rangeLength,
  resolveRange,
  todayInSaoPaulo,
} from "@/lib/date-range";
import {
  summarizeActionEvents,
  summarizeLinkClicks,
  summarizeUtmSources,
} from "@/lib/metrics-helpers";
import { getPanelContext } from "@/lib/panel-data";
import { siteUrl } from "@/lib/redirect";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  title: "Métricas",
};

export default async function MetricasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { page, plan } = await getPanelContext();
  const supabase = await createClient();
  const isPro = plan !== "free";
  const today = todayInSaoPaulo();
  const range = resolveRange(await searchParams, today, plan);
  const length = rangeLength(range);

  const beforeFrom = addDays(range.from, -length);
  const start = dayStartIso(range.from);
  const end = dayStartIso(addDays(range.to, 1));

  const countWhatsapp = (from: string, to: string) =>
    supabase
      .from("click_events")
      .select("*", { count: "exact", head: true })
      .eq("page_id", page.id)
      .eq("event", "whatsapp")
      .gte("occurred_at", from)
      .lt("occurred_at", to);

  const [dailyRes, waNow, waBefore, eventsRes, utmRes] = await Promise.all([
    supabase.rpc("page_stats_daily", {
      p_page: page.id,
      p_from: beforeFrom,
      p_to: range.to,
    }),
    countWhatsapp(start, end),
    countWhatsapp(dayStartIso(beforeFrom), start),
    // Clicks per link and per button are Pro: the free plan never loads them.
    isPro
      ? supabase
          .from("click_events")
          .select("link_id, event, occurred_at")
          .eq("page_id", page.id)
          .neq("event", "view")
          .gte("occurred_at", start)
          .lt("occurred_at", end)
      : null,
    supabase
      .from("click_events")
      .select("utm_source, occurred_at")
      .eq("page_id", page.id)
      .eq("event", "view")
      .not("utm_source", "is", null)
      .gte("occurred_at", start)
      .lt("occurred_at", end),
  ]);

  const daily = (dailyRes.data ?? []).map((r) => ({
    day: String(r.day),
    views: Number(r.views ?? 0),
    clicks: Number(r.clicks ?? 0),
  }));
  const days = daily.slice(length);
  const totals = (list: typeof daily, whatsapp: number | null) => ({
    views: list.reduce((sum, d) => sum + d.views, 0),
    clicks: list.reduce((sum, d) => sum + d.clicks, 0),
    whatsapp: whatsapp ?? 0,
  });

  const events = eventsRes?.data ?? [];
  const since = Date.parse(start);

  return (
    <MetricsView
      range={range}
      today={today}
      plan={plan}
      days={days}
      current={totals(days, waNow.count)}
      before={totals(daily.slice(0, length), waBefore.count)}
      perLink={summarizeLinkClicks(page.links ?? [], events, since)}
      actions={summarizeActionEvents(events, since)}
      utmSources={summarizeUtmSources(utmRes.data ?? [], since)}
      pageUrl={`${siteUrl()}/${page.slug}`}
    />
  );
}
