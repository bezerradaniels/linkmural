import { companiesHref } from "@/lib/admin/company-filters";
import { companyStatus } from "@/lib/admin/company-status";
import {
  SAO_PAULO_TZ,
  spDateKey,
  type AdminDateRange,
} from "@/lib/admin/date-range";
import { fetchAll } from "@/lib/admin/fetch-all";
import { formatCount, formatPercent } from "@/lib/admin/format";
import {
  addedDelta,
  lowerIsBetterDelta,
  periodDelta,
  type KpiDelta,
} from "@/lib/admin/kpi-delta";
import { assertLoaded } from "@/lib/admin/load";
import { monthlyCents, summarizeRevenue } from "@/lib/admin/revenue";
import { PAID_STATUSES } from "@/lib/billing-core";
import { addDays } from "@/lib/date-range";
import { formatBrl, toPlan } from "@/lib/plans";
import { createAdminClient } from "@/utils/supabase/admin";

export const FUNNEL_STEPS = [
  { key: "signup", label: "Cadastro", shortLabel: "1. Cadastro" },
  {
    key: "email_verified",
    label: "E-mail verificado",
    shortLabel: "2. E-mail verificado",
  },
  {
    key: "published",
    label: "Página publicada",
    shortLabel: "3. Página publicada",
  },
  { key: "subscribed", label: "Assinante", shortLabel: "4. Assinante" },
] as const;

const dayLabel = new Intl.DateTimeFormat("pt-BR", {
  timeZone: SAO_PAULO_TZ,
  day: "2-digit",
  month: "short",
});

function spShortLabel(date: Date): string {
  return dayLabel
    .format(date)
    .replace(/\./g, "")
    .replace(/\s+de\s+/g, " ");
}

function spMidnightIso(isoDay: string, endOfDay = false): string {
  return endOfDay
    ? `${isoDay}T23:59:59.999-03:00`
    : `${isoDay}T00:00:00.000-03:00`;
}

function pctOf(value: number, total: number): number {
  if (total <= 0) return 0;
  return Number(((value / total) * 100).toFixed(1));
}

export type KpiSparkData = {
  id: string;
  label: string;
  value: string;
  /** Same number without formatting, for the CSV. Null when there is none. */
  amount: number | null;
  /** Null when there is nothing to compare. */
  delta: KpiDelta | null;
  /** What the change is measured against. */
  compareLabel: string;
  color: string;
  /** Daily values of this same metric. Left out when there is no history. */
  series?: number[];
};

export type FunnelStepDatum = {
  key: string;
  label: string;
  shortLabel: string;
  count: number;
  pctOfTop: number;
};

export type PerformanceRowDatum = {
  id: string;
  label: string;
  sublabel: string;
  metric: string;
  href: string;
};

export type DailyTrendPoint = {
  date: string;
  label: string;
  views: number;
  clicks: number;
  signups: number;
  published: number;
};

export type InsightDatum = {
  id: string;
  tone: "danger" | "emerald" | "indigo";
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
};

export type HorizontalRankDatum = {
  id: string;
  label: string;
  count: number;
  pct: number;
  color: string;
};

export type AdminDashboardData = {
  range: AdminDateRange;
  kpis: KpiSparkData[];
  funnel: {
    steps: FunnelStepDatum[];
    overallConversionPct: number;
    totalDropOffs: number;
    biggestDropLabel: string;
    biggestDropCount: number;
    opportunityStep: string;
    /** List of the accounts to work on. */
    opportunityHref: string;
  };
  performanceRows: PerformanceRowDatum[];
  /** Counts behind performanceRows, for the CSV. */
  base: { label: string; count: number; pct: number | null }[];
  dailySeries: DailyTrendPoint[];
  insights: InsightDatum[];
  deviceBreakdown: HorizontalRankDatum[];
  sourceBreakdown: HorizontalRankDatum[];
  totals: {
    totalProfiles: number;
    publishedPages: number;
    draftPages: number;
    blockedPages: number;
    mrrCents: number;
    viewsInRange: number;
    clicksInRange: number;
    signupsInRange: number;
    /** Some table was larger than the reading limit. */
    truncated: boolean;
    openReports: number;
  };
};

export async function getAdminDashboardData(
  range: AdminDateRange,
): Promise<AdminDashboardData> {
  const admin = createAdminClient();
  const prevStartIso = spMidnightIso(range.prevFromKey, false);
  const rangeEndIso = spMidnightIso(range.toKey, true);

  const [
    profilesAllRes,
    pagesAllRes,
    openReportsRes,
    clicksWindowRes,
    eventsWindowRes,
    activeSubsRes,
    authUsersRes,
  ] = await Promise.all([
    fetchAll((from, to) =>
      admin
        .from("profiles")
        .select("id, plan, created_at, suspended_at")
        .order("id")
        .range(from, to),
    ),
    fetchAll((from, to) =>
      admin
        .from("pages")
        .select("owner_id, slug, published, blocked_at, created_at")
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, to),
    ),
    admin
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "open"),
    fetchAll((from, to) =>
      admin
        .from("click_events")
        .select("event, occurred_at, device")
        .gte("occurred_at", prevStartIso)
        .lte("occurred_at", rangeEndIso)
        .order("id")
        .range(from, to),
    ),
    fetchAll((from, to) =>
      admin
        .from("onboarding_events")
        .select("event, occurred_at, metadata")
        .eq("event", "origem_capturada")
        .gte("occurred_at", prevStartIso)
        .lte("occurred_at", rangeEndIso)
        .order("id")
        .range(from, to),
    ),
    fetchAll((from, to) =>
      admin
        .from("subscriptions")
        .select("user_id, billing_interval, status, created_at")
        .in("status", [...PAID_STATUSES])
        .order("id")
        .range(from, to),
    ),
    fetchAll(async (from) => {
      const { data, error } = await admin.auth.admin.listUsers({
        page: from / 1000 + 1,
        perPage: 1000,
      });
      return { data: data.users, error };
    }),
  ]);

  assertLoaded(
    "visao geral",
    profilesAllRes,
    pagesAllRes,
    openReportsRes,
    clicksWindowRes,
    eventsWindowRes,
    activeSubsRes,
    authUsersRes,
  );

  // Build daily map for current range
  const dailyMap = new Map<string, DailyTrendPoint>();
  for (let i = 0; i < range.daysCount; i++) {
    const key = addDays(range.fromKey, i);
    dailyMap.set(key, {
      date: key,
      label: spShortLabel(new Date(`${key}T12:00:00-03:00`)),
      views: 0,
      clicks: 0,
      signups: 0,
      published: 0,
    });
  }

  // 1. Profiles & plans
  const allProfiles = profilesAllRes.data ?? [];
  const totalProfiles = allProfiles.length;
  let newProfilesCur = 0;
  let newProfilesPrev = 0;
  let freeCount = 0;
  let proCount = 0;

  for (const p of allProfiles) {
    if (toPlan(p.plan) === "pro") proCount++;
    else freeCount++;

    const day = spDateKey(new Date(p.created_at));
    if (day >= range.fromKey && day <= range.toKey) {
      newProfilesCur++;
      const b = dailyMap.get(day);
      if (b) b.signups++;
    } else if (day >= range.prevFromKey && day <= range.prevToKey) {
      newProfilesPrev++;
    }
  }

  // 2. Pages
  const allPages = pagesAllRes.data ?? [];
  let publishedPages = 0;
  let draftPages = 0;
  let blockedPages = 0;
  let newPublishedCur = 0;
  const ownersWithPublishedPage = new Set<string>();

  for (const p of allPages) {
    if (p.blocked_at) blockedPages++;
    else if (p.published) {
      publishedPages++;
      ownersWithPublishedPage.add(p.owner_id);
    } else draftPages++;

    if (p.published && !p.blocked_at) {
      const day = spDateKey(new Date(p.created_at));
      if (day >= range.fromKey && day <= range.toKey) {
        newPublishedCur++;
        const b = dailyMap.get(day);
        if (b) b.published++;
      }
    }
  }

  // Same status as the companies list, so each number matches the list it opens.
  const primaryPage = new Map<string, (typeof allPages)[number]>();
  for (const p of allPages) {
    if (!primaryPage.has(p.owner_id)) primaryPage.set(p.owner_id, p);
  }
  let draftAccounts = 0;
  let accountsWithoutPage = 0;
  for (const p of allProfiles) {
    const page = primaryPage.get(p.id);
    const { key } = companyStatus({
      suspended_at: p.suspended_at,
      blocked: Boolean(page?.blocked_at),
      published: Boolean(page?.published),
      slug: page?.slug ?? null,
    });
    if (key === "draft") draftAccounts++;
    else if (key === "no_page") accountsWithoutPage++;
  }

  // 3. Subscriptions & MRR
  const activeSubs = activeSubsRes.data ?? [];
  const paidSubOwners = new Set<string>();
  const mrrCents = summarizeRevenue(activeSubs).active.cents;
  let newMrrCents = 0;

  for (const sub of activeSubs) {
    paidSubOwners.add(sub.user_id);
    const day = spDateKey(new Date(sub.created_at));
    if (sub.status === "active" && day >= range.fromKey && day <= range.toKey)
      newMrrCents += monthlyCents(sub);
  }

  // 4. Clicks & Views (current + previous range)
  let viewsCur = 0;
  let clicksCur = 0;
  let viewsPrev = 0;
  let mobileEvents = 0;
  let desktopEvents = 0;
  let tabletEvents = 0;
  let otherDeviceEvents = 0;

  for (const row of clicksWindowRes.data ?? []) {
    const day = spDateKey(new Date(row.occurred_at));
    const isView = row.event === "view";
    if (day >= range.fromKey && day <= range.toKey) {
      if (isView) viewsCur++;
      else clicksCur++;
      const b = dailyMap.get(day);
      if (b) {
        if (isView) b.views++;
        else b.clicks++;
      }
      const dev = (row.device ?? "").toLowerCase();
      if (dev === "mobile") mobileEvents++;
      else if (dev === "desktop") desktopEvents++;
      else if (dev === "tablet") tabletEvents++;
      else otherDeviceEvents++;
    } else if (day >= range.prevFromKey && day <= range.prevToKey) {
      if (isView) viewsPrev++;
    }
  }

  // 5. Cohort funnel (Signup -> Email verified -> Published -> Subscribed) & UTM sources
  const verifiedUserIds = new Set<string>();
  for (const u of authUsersRes.data) {
    if (u.email_confirmed_at) {
      verifiedUserIds.add(u.id);
    }
  }

  const sourceCounts = new Map<string, number>();
  for (const e of eventsWindowRes.data ?? []) {
    const day = spDateKey(new Date(e.occurred_at));
    if (
      day >= range.fromKey &&
      day <= range.toKey &&
      e.event === "origem_capturada" &&
      e.metadata &&
      typeof e.metadata === "object"
    ) {
      const meta = e.metadata as Record<string, unknown>;
      const rawSrc =
        (typeof meta.utm_source === "string" && meta.utm_source.trim()) ||
        (typeof meta.referer === "string" && meta.referer.trim()) ||
        "Direto";
      const label = rawSrc.length > 26 ? `${rawSrc.slice(0, 24)}…` : rawSrc;
      sourceCounts.set(label, (sourceCounts.get(label) ?? 0) + 1);
    }
  }

  let signupCur = 0;
  let verifiedCur = 0;
  let publishedCohortCur = 0;
  let subscribedCohortCur = 0;

  let signupPrev = 0;
  let publishedCohortPrev = 0;

  for (const p of allProfiles) {
    const day = spDateKey(new Date(p.created_at));
    const isVerified = verifiedUserIds.has(p.id);
    const isPub = ownersWithPublishedPage.has(p.id);
    const isSub = paidSubOwners.has(p.id) || p.plan !== "free";

    if (day >= range.fromKey && day <= range.toKey) {
      signupCur++;
      if (isVerified) verifiedCur++;
      if (isVerified && isPub) publishedCohortCur++;
      if (isVerified && isPub && isSub) subscribedCohortCur++;
    } else if (day >= range.prevFromKey && day <= range.prevToKey) {
      signupPrev++;
      if (isVerified && isPub) publishedCohortPrev++;
    }
  }

  const funnelCountMap: Record<string, number> = {
    signup: signupCur,
    email_verified: verifiedCur,
    published: publishedCohortCur,
    subscribed: subscribedCohortCur,
  };

  const convCur = signupCur > 0 ? pctOf(subscribedCohortCur, signupCur) : 0;
  const activationCur =
    signupCur > 0 ? pctOf(publishedCohortCur, signupCur) : 0;
  const abandonCur = Number((100 - activationCur).toFixed(1));

  const activationPrev =
    signupPrev > 0 ? pctOf(publishedCohortPrev, signupPrev) : 0;
  const abandonPrev = Number((100 - activationPrev).toFixed(1));

  const steps: FunnelStepDatum[] = FUNNEL_STEPS.map((s) => {
    const count = funnelCountMap[s.key] ?? 0;
    return {
      key: s.key,
      label: s.label,
      shortLabel: s.shortLabel,
      count,
      pctOfTop: signupCur > 0 ? pctOf(count, signupCur) : 0,
    };
  });

  const noSignups = signupCur === 0;
  let biggestDropLabel = noSignups
    ? "Sem cadastros no período"
    : "Sem quedas registradas";
  let biggestDropCount = 0;
  let opportunityStep = noSignups ? "—" : "Funil equilibrado";
  let opportunityKey = "";
  for (let i = 0; i < steps.length - 1; i++) {
    const drop = Math.max(0, steps[i].count - steps[i + 1].count);
    if (drop > biggestDropCount) {
      biggestDropCount = drop;
      biggestDropLabel = `${steps[i].label} para ${steps[i + 1].label} (${drop})`;
      opportunityStep = steps[i + 1].label;
      opportunityKey = steps[i + 1].key;
    }
  }
  const created = `${range.fromKey}_${range.toKey}`;
  const opportunityHref = companiesHref({
    created,
    ...(opportunityKey === "published" && { page: "unpublished" }),
    ...(opportunityKey === "subscribed" && {
      page: "published",
      plan: "free",
    }),
  });

  const dailySeries = Array.from(dailyMap.values());
  const signupsSpark = dailySeries.map((d) => d.signups);
  const publishedSpark = dailySeries.map((d) => d.published);
  const viewsSpark = dailySeries.map((d) => d.views);

  const versus = `vs ${range.prevRangeLabel}`;
  const kpis: KpiSparkData[] = [
    {
      id: "mrr",
      label: "MRR estimado",
      value: formatBrl(mrrCents),
      amount: mrrCents / 100,
      delta: addedDelta(newMrrCents, formatBrl(newMrrCents)),
      compareLabel: "no período",
      color: "var(--action)",
    },
    {
      id: "accounts",
      label: "Novas contas",
      value: newProfilesCur.toLocaleString("pt-BR"),
      amount: newProfilesCur,
      delta: periodDelta(newProfilesCur, newProfilesPrev),
      compareLabel: versus,
      color: "var(--action)",
      series: signupsSpark,
    },
    {
      id: "published",
      label: "Páginas publicadas",
      value: publishedPages.toLocaleString("pt-BR"),
      amount: publishedPages,
      delta: addedDelta(
        newPublishedCur,
        newPublishedCur.toLocaleString("pt-BR"),
      ),
      compareLabel: "no período",
      color: "var(--action)",
      series: publishedSpark,
    },
    {
      id: "views",
      label: "Visitas",
      value: viewsCur.toLocaleString("pt-BR"),
      amount: viewsCur,
      delta: periodDelta(viewsCur, viewsPrev),
      compareLabel: versus,
      color: "var(--action)",
      series: viewsSpark,
    },
    {
      id: "abandon",
      label: "Não publicaram",
      value: noSignups ? "—" : formatPercent(abandonCur),
      amount: noSignups ? null : abandonCur,
      delta:
        noSignups || signupPrev === 0
          ? null
          : lowerIsBetterDelta(abandonCur, abandonPrev),
      compareLabel: noSignups
        ? "Sem cadastros no período"
        : signupPrev === 0
          ? "Sem cadastros antes para comparar"
          : versus,
      color: "var(--negative)",
    },
  ];

  const openReports = openReportsRes.count ?? 0;
  const totalPlans = Math.max(1, freeCount + proCount);

  const performanceRows: PerformanceRowDatum[] = [
    {
      id: "pro",
      label: "Plano Pro",
      sublabel: formatCount(proCount, "conta", "contas"),
      metric: formatPercent(pctOf(proCount, totalPlans)),
      href: companiesHref({ plan: "pro" }),
    },
    {
      id: "free",
      label: "Plano Grátis",
      sublabel: formatCount(freeCount, "conta", "contas"),
      metric: formatPercent(pctOf(freeCount, totalPlans)),
      href: companiesHref({ plan: "free" }),
    },
    {
      id: "drafts",
      label: "Contas em rascunho",
      sublabel: "Página criada e não publicada",
      metric: draftAccounts.toLocaleString("pt-BR"),
      href: companiesHref({ page: "draft" }),
    },
    {
      id: "reports",
      label: "Denúncias abertas",
      sublabel: openReports > 0 ? "Aguardando revisão" : "Fila zerada",
      metric: openReports.toLocaleString("pt-BR"),
      href: "/admin/moderacao",
    },
  ];

  const insights: InsightDatum[] = [
    {
      id: "funnel-drop",
      tone: biggestDropCount > 0 ? "danger" : "indigo",
      title: noSignups
        ? "Sem cadastros no período"
        : biggestDropCount > 0
          ? "Maior queda no cadastro"
          : "Funil sem quedas",
      description: noSignups
        ? "Escolha um período maior para analisar o funil."
        : biggestDropCount > 0
          ? `${formatCount(biggestDropCount, "conta parou", "contas pararam")} antes da etapa “${opportunityStep}”.`
          : "Quem se cadastrou no período passou por todas as etapas.",
      ...(biggestDropCount > 0
        ? { ctaLabel: "Ver estas contas", href: opportunityHref }
        : { ctaLabel: "Ver empresas", href: "/admin/empresas" }),
    },
    {
      id: "no-page",
      tone: accountsWithoutPage ? "indigo" : "emerald",
      title: accountsWithoutPage
        ? "Contas sem página criada"
        : "Todas as contas têm página",
      description: accountsWithoutPage
        ? `${formatCount(accountsWithoutPage, "conta ainda não criou", "contas ainda não criaram")} a primeira página.`
        : "Ninguém parou antes de criar a primeira página.",
      ctaLabel: accountsWithoutPage ? "Ver estas contas" : "Ver empresas",
      href: accountsWithoutPage
        ? companiesHref({ page: "no_page" })
        : "/admin/empresas",
    },
    {
      id: "moderation",
      tone: "indigo",
      title:
        openReports > 0
          ? formatCount(openReports, "denúncia aberta", "denúncias abertas")
          : "Moderação em dia",
      description:
        openReports > 0
          ? "Há páginas sinalizadas aguardando análise."
          : "Nenhuma denúncia pendente na fila.",
      ctaLabel: "Ir para moderação",
      href: "/admin/moderacao",
    },
  ];

  const totalDevices = Math.max(
    1,
    mobileEvents + desktopEvents + tabletEvents + otherDeviceEvents,
  );
  const deviceBreakdown: HorizontalRankDatum[] = [
    {
      id: "mobile",
      label: "Celular",
      count: mobileEvents,
      pct: pctOf(mobileEvents, totalDevices),
      color: "var(--action)",
    },
    {
      id: "desktop",
      label: "Computador",
      count: desktopEvents,
      pct: pctOf(desktopEvents, totalDevices),
      color: "var(--action)",
    },
    {
      id: "tablet",
      label: "Tablet",
      count: tabletEvents,
      pct: pctOf(tabletEvents, totalDevices),
      color: "var(--action)",
    },
    {
      id: "other",
      label: "Outros",
      count: otherDeviceEvents,
      pct: pctOf(otherDeviceEvents, totalDevices),
      color: "var(--action)",
    },
  ];

  const totalSources = Math.max(
    1,
    Array.from(sourceCounts.values()).reduce((a, b) => a + b, 0),
  );
  const sourceBreakdown: HorizontalRankDatum[] = Array.from(
    sourceCounts.entries(),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, count], idx) => ({
      id: `src-${idx}`,
      label,
      count,
      pct: pctOf(count, totalSources),
      color: "var(--action)",
    }));

  return {
    range,
    kpis,
    funnel: {
      steps,
      overallConversionPct: convCur,
      totalDropOffs: Math.max(0, signupCur - subscribedCohortCur),
      biggestDropLabel,
      biggestDropCount,
      opportunityStep,
      opportunityHref,
    },
    performanceRows,
    base: [
      { label: "Plano Pro", count: proCount, pct: pctOf(proCount, totalPlans) },
      {
        label: "Plano Grátis",
        count: freeCount,
        pct: pctOf(freeCount, totalPlans),
      },
      { label: "Contas em rascunho", count: draftAccounts, pct: null },
      { label: "Contas sem página", count: accountsWithoutPage, pct: null },
      { label: "Denúncias abertas", count: openReports, pct: null },
    ],
    dailySeries,
    insights,
    deviceBreakdown,
    sourceBreakdown,
    totals: {
      totalProfiles,
      publishedPages,
      draftPages,
      blockedPages,
      mrrCents,
      viewsInRange: viewsCur,
      clicksInRange: clicksCur,
      signupsInRange: signupCur,
      truncated: [
        profilesAllRes,
        pagesAllRes,
        clicksWindowRes,
        eventsWindowRes,
        activeSubsRes,
        authUsersRes,
      ].some((res) => res.truncated),
      openReports,
    },
  };
}
