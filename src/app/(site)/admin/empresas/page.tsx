import type { Metadata } from "next";
import { toPlan } from "@/lib/plans";
import { fetchAll } from "@/lib/admin/fetch-all";
import { assertLoaded } from "@/lib/admin/load";
import { isCancelScheduled } from "@/lib/admin/revenue";
import { stripeCustomerUrl } from "@/lib/admin/stripe-url";
import { createAdminClient } from "@/utils/supabase/admin";
import {
  EmpresasTable,
  type EmpresaOrigin,
  type EmpresaRow,
} from "./empresas-table";

export const metadata: Metadata = {
  title: "Empresas",
};

function getSnapshotTime() {
  const nowMs = Date.now();
  return {
    nowMs,
    thirtyDaysAgoIso: new Date(nowMs - 30 * 86_400_000).toISOString(),
  };
}

function hostFromReferer(referer: string | null): string | null {
  if (!referer) return null;
  try {
    return new URL(referer).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function readStr(obj: Record<string, unknown>, key: string): string | null {
  const v = obj[key];
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

export default async function AdminEmpresasPage() {
  const admin = createAdminClient();
  const { nowMs, thirtyDaysAgoIso } = getSnapshotTime();

  const [profilesRes, pagesRes, subsRes, linksRes, clicksRes, originEventsRes] =
    await Promise.all([
      fetchAll((from, to) =>
        admin
          .from("profiles")
          .select(
            "id, full_name, email, plan, role, stripe_customer_id, created_at, suspended_at",
          )
          .order("created_at", { ascending: false })
          .order("id")
          .range(from, to),
      ),
      fetchAll((from, to) =>
        admin
          .from("pages")
          .select(
            "id, owner_id, slug, business_name, city, whatsapp, phone, published, blocked_at, onboarding_step",
          )
          .order("created_at", { ascending: false })
          .order("id")
          .range(from, to),
      ),
      fetchAll((from, to) =>
        admin
          .from("subscriptions")
          .select(
            "user_id, billing_interval, status, current_period_end, cancel_at_period_end",
          )
          .order("created_at", { ascending: false })
          .order("id")
          .range(from, to),
      ),
      fetchAll((from, to) =>
        admin
          .from("links")
          .select("page_id")
          .eq("active", true)
          .order("id")
          .range(from, to),
      ),
      fetchAll((from, to) =>
        admin
          .from("click_events")
          .select("page_id, event")
          .gte("occurred_at", thirtyDaysAgoIso)
          .order("id")
          .range(from, to),
      ),
      fetchAll((from, to) =>
        admin
          .from("onboarding_events")
          .select("user_id, metadata")
          .eq("event", "origem_capturada")
          .order("occurred_at", { ascending: false })
          .order("id")
          .range(from, to),
      ),
    ]);

  assertLoaded(
    "empresas",
    profilesRes,
    pagesRes,
    subsRes,
    linksRes,
    clicksRes,
    originEventsRes,
  );

  // Primary page per owner
  type PageRecord = NonNullable<typeof pagesRes.data>[number];
  const pagesByOwner = new Map<string, PageRecord[]>();
  for (const p of pagesRes.data ?? []) {
    const arr = pagesByOwner.get(p.owner_id) ?? [];
    arr.push(p);
    pagesByOwner.set(p.owner_id, arr);
  }

  // Latest subscription per user
  type SubRecord = NonNullable<typeof subsRes.data>[number];
  const subByUser = new Map<string, SubRecord>();
  for (const s of subsRes.data ?? []) {
    if (!subByUser.has(s.user_id)) {
      subByUser.set(s.user_id, s);
    }
  }

  // Links count per page
  const linksCountByPage = new Map<string, number>();
  for (const l of linksRes.data ?? []) {
    linksCountByPage.set(l.page_id, (linksCountByPage.get(l.page_id) ?? 0) + 1);
  }

  // 30d views & clicks per page
  const trafficByPage = new Map<string, { views: number; clicks: number }>();
  for (const c of clicksRes.data ?? []) {
    const cur = trafficByPage.get(c.page_id) ?? { views: 0, clicks: 0 };
    if (c.event === "view") cur.views++;
    else cur.clicks++;
    trafficByPage.set(c.page_id, cur);
  }

  // Acquisition origin per user (from onboarding_events 'origem_capturada')
  const originByUser = new Map<string, EmpresaOrigin>();
  for (const ev of originEventsRes.data ?? []) {
    if (!ev.user_id || originByUser.has(ev.user_id)) continue;
    const meta =
      ev.metadata &&
      typeof ev.metadata === "object" &&
      !Array.isArray(ev.metadata)
        ? (ev.metadata as Record<string, unknown>)
        : {};
    const referer = readStr(meta, "referer");
    const source = readStr(meta, "utm_source");
    const medium = readStr(meta, "utm_medium");
    const campaign = readStr(meta, "utm_campaign");
    const content = readStr(meta, "utm_content");
    const term = readStr(meta, "utm_term");
    const label = source ?? hostFromReferer(referer) ?? "Direto";
    originByUser.set(ev.user_id, {
      label,
      referer,
      campaign,
      content,
      medium,
      source,
      term,
    });
  }

  const rows: EmpresaRow[] = (profilesRes.data ?? []).map((prof) => {
    const pages = pagesByOwner.get(prof.id) ?? [];
    const primary = pages[0] ?? null;
    const sub = subByUser.get(prof.id) ?? null;

    let linksCount = 0;
    let views30d = 0;
    let clicks30d = 0;
    let hasWhatsapp = false;

    for (const p of pages) {
      linksCount += linksCountByPage.get(p.id) ?? 0;
      const t = trafficByPage.get(p.id);
      if (t) {
        views30d += t.views;
        clicks30d += t.clicks;
      }
      if (p.whatsapp || p.phone) hasWhatsapp = true;
    }

    const capturedOrigin = originByUser.get(prof.id);
    const origin: EmpresaOrigin = capturedOrigin ?? {
      label: "Direto",
      referer: null,
      campaign: null,
      content: null,
      medium: null,
      source: null,
      term: null,
    };

    return {
      id: prof.id,
      full_name: prof.full_name,
      email: prof.email,
      plan: toPlan(prof.plan),
      role: prof.role,
      created_at: prof.created_at,
      suspended_at: prof.suspended_at,
      page_id: primary?.id ?? null,
      pages_count: pages.length,
      slug: primary?.slug ?? null,
      business_name: primary?.business_name ?? null,
      city: primary?.city ?? null,
      published: Boolean(primary?.published),
      blocked: Boolean(primary?.blocked_at),
      onboarding_step: primary?.onboarding_step ?? 0,
      sub_status: sub?.status ?? null,
      sub_interval: sub?.billing_interval ?? null,
      sub_period_end: sub?.current_period_end ?? null,
      sub_cancel_at_end: sub ? isCancelScheduled(sub) : false,
      stripe_url: stripeCustomerUrl(prof.stripe_customer_id),
      links_count: linksCount,
      views_30d: views30d,
      clicks_30d: clicks30d,
      has_whatsapp: hasWhatsapp,
      origin,
    };
  });

  const truncated = [
    profilesRes,
    pagesRes,
    subsRes,
    linksRes,
    clicksRes,
    originEventsRes,
  ].some((res) => res.truncated);

  return <EmpresasTable rows={rows} nowMs={nowMs} truncated={truncated} />;
}
