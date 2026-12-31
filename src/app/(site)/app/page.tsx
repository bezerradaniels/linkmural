import Link from "next/link";
import {
  HomeChecklistCard,
  type ChecklistItem,
} from "@/components/app/HomeChecklistCard";
import { KpiSparkCard } from "@/components/app/KpiSparkCard";
import { LinkIconGlyph } from "@/components/app/LinkIconGlyph";
import { QuickShareBar } from "@/components/app/QuickShareBar";
import { DateRangePicker } from "@/components/app/DateRangePicker";
import { UserPerformanceChart } from "@/components/app/UserPerformanceChart";
import {
  Alert,
  Avatar,
  Icon,
  Progress,
  buttonClasses,
  optionClasses,
} from "@/components/ui";
import {
  addDays,
  formatRange,
  groupForChart,
  rangeLength,
  rangeQuery,
  resolveRange,
  todayInSaoPaulo,
} from "@/lib/date-range";
import { getPanelContext } from "@/lib/panel-data";
import {
  calcDeltaPercent,
  formatDelta,
  formatMetricNumber,
} from "@/lib/panel-helpers";
import { PLANS, planInfo } from "@/lib/plans";
import { mediaUrl } from "@/lib/public-page";
import { siteUrl } from "@/lib/redirect";
import { createAdminClient } from "@/utils/supabase/admin";
import { createClient } from "@/utils/supabase/server";

export default async function AppHomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { profile, page, plan, downgraded } = await getPanelContext();
  const limits = planInfo(plan);
  const pageUrl = `${siteUrl()}/${page.slug}`;
  const firstName = profile.full_name?.trim().split(/\s+/)[0] ?? null;
  const avatarUrl = mediaUrl(page.avatar_path);
  const today = todayInSaoPaulo();
  const range = resolveRange(await searchParams, today, plan);
  const length = rangeLength(range);
  const metricsHref = `/app/metricas${rangeQuery(range)}`;

  // The period plus the same number of days before it, for the comparison.
  const supabase = await createClient();
  const { data: statsRows } = await supabase.rpc("page_stats_daily", {
    p_page: page.id,
    p_from: addDays(range.from, -length),
    p_to: range.to,
  });

  const rows = statsRows ?? [];
  const daily = rows.map((r) => ({
    day: String(r.day),
    views: Number(r.views ?? 0),
    clicks: Number(r.clicks ?? 0),
  }));
  const before = daily.slice(0, length);
  const current = daily.slice(length);
  const total = (list: typeof daily, key: "views" | "clicks") =>
    list.reduce((sum, d) => sum + d[key], 0);

  const views = total(current, "views");
  const clicks = total(current, "clicks");
  const viewsDeltaPct = calcDeltaPercent(views, total(before, "views"));
  const clicksDeltaPct = calcDeltaPercent(clicks, total(before, "clicks"));
  const viewsDelta = formatDelta(viewsDeltaPct);
  const clicksDelta = formatDelta(clicksDeltaPct);
  const ctrPct = views > 0 ? Math.round((clicks / views) * 100) : 0;

  // A single day has no trend to draw.
  const trend = length > 1 ? current : [];
  const viewsSeries = trend.map((d) => d.views);
  const clicksSeries = trend.map((d) => d.clicks);
  const ctrSeries = trend.map((d) =>
    d.views > 0 ? Math.round((d.clicks / d.views) * 100) : 0,
  );
  const showsToday = range.to === today && length > 1;
  const viewsToday = current.at(-1)?.views ?? 0;
  const clicksToday = current.at(-1)?.clicks ?? 0;
  const periodText = formatRange(range.from, range.to);

  // Check onboarding_events for checklist items.
  let copiedLink = false;
  let downloadedQr = false;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const { data: evs } = await createAdminClient()
        .from("onboarding_events")
        .select("event")
        .eq("page_id", page.id)
        .in("event", ["link_copiado", "qr_baixado"]);
      for (const e of evs ?? []) {
        if (e.event === "link_copiado") copiedLink = true;
        if (e.event === "qr_baixado") downloadedQr = true;
      }
    } catch {
      // Ignore if migration hasn't been applied yet
    }
  }

  const checklist: ChecklistItem[] = [
    {
      id: "logo",
      label: "Logo",
      done: Boolean(page.avatar_path),
    },
    {
      id: "bio",
      label: "Descrição",
      done: Boolean(page.bio),
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      done: Boolean(page.whatsapp),
    },
    ...(limits.openingHours
      ? [
          {
            id: "hours" as const,
            label: "Horários",
            done: Boolean(page.hours),
          },
        ]
      : []),
    {
      id: "first_link",
      label: "Primeiro link",
      done: page.links.length > 0,
    },
    {
      id: "style",
      label: "Estilo da página",
      done: page.onboarding_step >= 7,
    },
    {
      id: "copy_link",
      label: "Link na bio",
      done: copiedLink,
    },
    {
      id: "qr",
      label: "Baixar QR code",
      done: downloadedQr,
    },
  ];

  const activeLinks = page.links.filter((l) => l.active);
  const linkCount = page.links.length;
  const pausedCount = linkCount - activeLinks.length;
  const nearLinkLimit =
    limits.maxLinks !== null && linkCount >= limits.maxLinks - 1;
  const hasIncompleteChecklist = checklist.some((c) => !c.done);

  return (
    <div className="flex flex-col gap-5">
      {/* Minimalist Top Greeting + Quick Share Bar */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h1 className="min-w-0 truncate font-display text-display-md tracking-[-0.03em] text-ink">
            Olá{firstName ? `, ${firstName}` : ""}!
          </h1>

          <div className="flex shrink-0 items-center gap-3">
            <DateRangePicker range={range} today={today} plan={plan} />
            <Link
              href="/app/conta"
              aria-label="Minha conta"
              className={buttonClasses({
                variant: "outline",
                className: "pr-3.5 pl-1.5 max-lg:hidden",
              })}
            >
              <Avatar
                src={avatarUrl}
                name={page.business_name || page.slug}
                size={32}
              />
              <span className="max-w-[140px] truncate text-caption font-semibold text-ink">
                {page.business_name || page.slug}
              </span>
            </Link>
          </div>
        </div>

        <QuickShareBar slug={page.slug} pageUrl={pageUrl} />
      </div>

      {/* Contextual Alerts (only when relevant) */}
      {downgraded && (
        <Alert tone="warning" title="Plano voltou para o Grátis">
          {pausedCount > 0
            ? `${pausedCount} ${pausedCount === 1 ? "link pausado" : "links pausados"} acima do limite.`
            : "Recursos Pro desativados."}{" "}
          <Link href="/app/plano" className="font-semibold underline">
            Reativar o Pro
          </Link>
        </Alert>
      )}

      {nearLinkLimit && !downgraded && (
        <Alert
          tone="warning"
          title={`${linkCount} de ${limits.maxLinks} links usados`}
        >
          <Link href="/app/plano" className="font-semibold underline">
            Conhecer o Pro
          </Link>
        </Alert>
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols) */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {/* 2x2 KPI Cards with Sparkline */}
          <section
            aria-label={`Métricas de ${periodText}`}
            className="grid grid-cols-2 gap-3.5"
          >
            <KpiSparkCard
              href={metricsHref}
              title="Visitas"
              value={formatMetricNumber(views)}
              subtitle={
                showsToday ? (
                  <>
                    <span
                      className={
                        viewsToday > 0
                          ? "font-semibold text-positive"
                          : "font-semibold text-ink-muted"
                      }
                    >
                      +{formatMetricNumber(viewsToday)}
                    </span>{" "}
                    hoje
                  </>
                ) : (
                  periodText
                )
              }
              deltaLabel={viewsDelta}
              tone={views > 0 ? "positive" : "neutral"}
              series={viewsSeries}
              animationDelay="50ms"
            />

            <KpiSparkCard
              href={metricsHref}
              title="Cliques"
              value={formatMetricNumber(clicks)}
              subtitle={
                showsToday ? (
                  <>
                    <span
                      className={
                        clicksToday > 0
                          ? "font-semibold text-positive"
                          : "font-semibold text-ink-muted"
                      }
                    >
                      +{formatMetricNumber(clicksToday)}
                    </span>{" "}
                    hoje
                  </>
                ) : (
                  periodText
                )
              }
              deltaLabel={clicksDelta}
              tone={clicks > 0 ? "positive" : "neutral"}
              series={clicksSeries}
              animationDelay="90ms"
            />

            <KpiSparkCard
              href={metricsHref}
              title="Conversão"
              value={`${ctrPct}%`}
              subtitle="cliques / visitas"
              tone="neutral"
              series={ctrSeries}
              animationDelay="130ms"
            />

            <KpiSparkCard
              href="/app/pagina"
              title={limits.maxLinks !== null ? "Links" : "Links ativos"}
              value={
                limits.maxLinks !== null
                  ? `${linkCount}/${limits.maxLinks}`
                  : formatMetricNumber(activeLinks.length)
              }
              subtitle={
                limits.maxLinks !== null ? "Links usados" : "Ilimitados"
              }
              periodLabel={PLANS[plan].label}
              tone={
                limits.maxLinks !== null && linkCount >= limits.maxLinks
                  ? "negative"
                  : "neutral"
              }
              animationDelay="170ms"
              footerExtra={
                limits.maxLinks !== null ? (
                  <div className="mt-1 w-full">
                    <Progress
                      value={linkCount}
                      max={limits.maxLinks}
                      label="Uso de links"
                      tone={
                        linkCount >= limits.maxLinks ? "warning" : "default"
                      }
                    />
                  </div>
                ) : undefined
              }
            />
          </section>

          {/* Active Links Preview List (inspired by "Stock Activities" floating cards) */}
          <section
            style={{ animationDelay: "190ms" }}
            className="flex animate-rise flex-col gap-3"
          >
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
                Seus links
              </h2>
              <Link
                href="/app/pagina"
                className="inline-flex min-h-11 items-center text-small font-semibold text-accent-text underline-offset-4 hover:underline"
              >
                Gerenciar
              </Link>
            </div>

            {activeLinks.length === 0 ? (
              <Link
                href="/app/pagina"
                className="flex items-center justify-between gap-3 rounded-[16px] border border-dashed border-line-strong bg-surface p-4 text-small font-medium text-ink-muted transition-colors hover:border-ink hover:text-ink"
              >
                <span>
                  {pausedCount > 0
                    ? `Nenhum link ativo (${pausedCount} ${pausedCount === 1 ? "pausado" : "pausados"})`
                    : "Adicionar primeiro link"}
                </span>
                <span className="inline-grid size-8 place-items-center rounded-full bg-accent text-on-accent">
                  <Icon name={pausedCount > 0 ? "chevron" : "plus"} size={16} />
                </span>
              </Link>
            ) : (
              <div className="flex flex-col gap-2">
                {activeLinks.slice(0, 4).map((link) => (
                  <Link
                    key={link.id}
                    href={`/app/pagina?edit=${link.id}`}
                    className="flex items-center justify-between gap-3 rounded-[16px] border border-line/70 bg-surface px-4 py-3 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-grid size-9 shrink-0 place-items-center rounded-[10px] bg-paper text-ink">
                        <LinkIconGlyph iconRef={link.icon} size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-small font-semibold text-ink">
                          {link.title}
                        </p>
                        {link.subtitle && (
                          <p className="truncate text-caption text-ink-muted">
                            {link.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <span
                      className={optionClasses(
                        false,
                        "inline-flex h-9 shrink-0 items-center gap-1 rounded-[10px] pr-2 pl-3 text-caption font-semibold",
                      )}
                    >
                      Editar
                      <Icon name="chevron" size={12} />
                    </span>
                  </Link>
                ))}

                {activeLinks.length > 4 && (
                  <Link
                    href="/app/pagina"
                    className={buttonClasses({ variant: "outline" })}
                  >
                    Ver todos ({activeLinks.length})
                  </Link>
                )}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN (5 cols) */}
        <div
          className={`flex gap-5 lg:col-span-5 lg:flex-col ${
            hasIncompleteChecklist ? "flex-col-reverse" : "flex-col"
          }`}
        >
          {/* Interactive Performance Chart + Dual CTAs */}
          <UserPerformanceChart
            key={`${range.from}:${range.to}`}
            series={groupForChart(current)}
            metricsHref={metricsHref}
            compact
          />

          {/* Compact Checklist with inline modals (hidden once 100% done) */}
          <HomeChecklistCard
            pageId={page.id}
            slug={page.slug}
            pageUrl={pageUrl}
            info={{
              business_name: page.business_name || page.slug,
              kind: page.kind ?? "",
              bio: page.bio ?? "",
              whatsapp: page.whatsapp ?? "",
              phone: page.phone ?? "",
              email: page.email ?? "",
              address: page.address ?? "",
              city: page.city ?? "",
              hours: page.hours,
              allow_indexing: page.allow_indexing,
            }}
            appearance={{
              style: page.style,
              theme: page.theme,
              show_branding: page.show_branding,
            }}
            items={checklist}
          />
        </div>
      </div>
    </div>
  );
}
