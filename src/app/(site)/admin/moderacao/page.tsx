import type { Metadata } from "next";
import { fetchAll } from "@/lib/admin/fetch-all";
import { assertLoaded } from "@/lib/admin/load";
import { groupReports, type Report } from "@/lib/admin/moderation";
import { createAdminClient } from "@/utils/supabase/admin";
import { ModerationQueue } from "./moderation-queue";

export const metadata: Metadata = {
  title: "Moderação",
};

const RESOLVED_LIMIT = 50;

const REPORT_FIELDS =
  "id, reason, details, status, created_at, pages(id, slug, business_name, blocked_at, owner_id, profiles(suspended_at), links(id, title, url, flagged_at))";

const one = <T,>(value: T | T[] | null): T | null =>
  Array.isArray(value) ? (value[0] ?? null) : value;

export default async function AdminModeracaoPage() {
  const admin = createAdminClient();

  // Open reports are read apart and in full: newer resolved ones must never
  // push an old open report out of the list.
  const [openRes, resolvedRes] = await Promise.all([
    fetchAll((from, to) =>
      admin
        .from("reports")
        .select(REPORT_FIELDS)
        .eq("status", "open")
        .order("created_at", { ascending: true })
        .order("id")
        .range(from, to),
    ),
    admin
      .from("reports")
      .select(REPORT_FIELDS, { count: "exact" })
      .neq("status", "open")
      .order("resolved_at", { ascending: false, nullsFirst: false })
      .limit(RESOLVED_LIMIT),
  ]);

  assertLoaded("moderacao", openRes, resolvedRes);

  const toReport = (r: (typeof openRes.data)[number]): Report[] => {
    const page = one(r.pages);
    if (!page) return [];
    return [
      {
        id: r.id,
        reason: r.reason,
        details: r.details,
        status: r.status,
        created_at: r.created_at,
        page: {
          id: page.id,
          slug: page.slug,
          business_name: page.business_name,
          blocked: Boolean(page.blocked_at),
          owner_id: page.owner_id,
          owner_suspended: Boolean(one(page.profiles)?.suspended_at),
          links: page.links.map((l) => ({
            id: l.id,
            title: l.title,
            url: l.url,
            flagged: Boolean(l.flagged_at),
          })),
        },
      },
    ];
  };

  return (
    <ModerationQueue
      open={groupReports(openRes.data.flatMap(toReport))}
      resolved={(resolvedRes.data ?? []).flatMap(toReport)}
      resolvedTotal={resolvedRes.count ?? 0}
    />
  );
}
