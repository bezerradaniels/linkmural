"use server";

import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { z } from "zod";
import type { AdminResult } from "@/lib/admin/action-result";
import { requireAdmin } from "@/lib/auth";
import { linkTag, pageTag } from "@/lib/public-page";
import { createAdminClient } from "@/utils/supabase/admin";
import type { Json } from "@/utils/supabase/types";

type AdminClient = ReturnType<typeof createAdminClient>;

function expireTag(tag: string) {
  try {
    updateTag(tag);
  } catch {
    revalidateTag(tag, "max");
  }
}

/** The database message goes to the server log; the screen says what to do. */
function failed(
  where: string,
  error: { message: string } | null,
  message = "Nada foi alterado. Tente de novo em instantes.",
): AdminResult {
  console.error(`[admin] ${where}:`, error?.message ?? "no rows");
  return { ok: false, error: message };
}

/** Finishes an action that worked: writes the log and refreshes the admin. */
async function done(
  log: {
    adminId: string;
    action: string;
    targetType: string;
    targetId: string;
    details?: Record<string, Json>;
  },
  extra: { reportIds?: string[] } = {},
): Promise<AdminResult> {
  let logError: string | null = null;
  try {
    const { error } = await createAdminClient()
      .from("admin_actions")
      .insert({
        admin_id: log.adminId,
        action: log.action,
        target_type: log.targetType,
        target_id: log.targetId,
        details: log.details ?? {},
      });
    logError = error?.message ?? null;
  } catch (err) {
    logError = String(err);
  }
  if (logError) console.error("[admin_actions] log failed:", logError);

  revalidatePath("/admin", "layout");
  return {
    ok: true,
    ...extra,
    ...(logError
      ? { warning: "A ação não ficou registrada em Atividades." }
      : {}),
  };
}

const uuidSchema = z.string().uuid();
const uuidListSchema = z.array(uuidSchema).max(1000);

export async function suspendUserAction(userId: string): Promise<AdminResult> {
  if (!uuidSchema.safeParse(userId).success) {
    return { ok: false, error: "Usuário inválido." };
  }
  const { userId: adminId } = await requireAdmin();
  if (userId === adminId) {
    return { ok: false, error: "Você não pode suspender a própria conta." };
  }

  const admin = createAdminClient();
  const { data: profile, error: readError } = await admin
    .from("profiles")
    .select("suspended_at")
    .eq("id", userId)
    .maybeSingle();
  if (readError) return failed("suspend: read", readError);
  if (!profile) return { ok: false, error: "Conta não encontrada." };
  if (profile.suspended_at) {
    return { ok: false, error: "Esta conta já está suspensa." };
  }

  // Pages get the same instant as the account: that is how reactivating tells
  // them from pages that moderation had already blocked. Pages go first, so a
  // failure here leaves nothing half done.
  const now = new Date().toISOString();
  const { data: pages, error: pagesError } = await admin
    .from("pages")
    .update({ blocked_at: now })
    .eq("owner_id", userId)
    .is("blocked_at", null)
    .select("id, slug");
  if (pagesError) return failed("suspend: pages", pagesError);

  const { error: profileError } = await admin
    .from("profiles")
    .update({ suspended_at: now })
    .eq("id", userId);
  if (profileError) {
    const { error: undoError } = await admin
      .from("pages")
      .update({ blocked_at: null })
      .eq("owner_id", userId)
      .eq("blocked_at", now);
    for (const p of pages) expireTag(pageTag(p.slug));
    if (undoError) {
      console.error("[admin] suspend: undo pages:", undoError.message);
      revalidatePath("/admin", "layout");
      return failed(
        "suspend: profile",
        profileError,
        "A conta não foi suspensa, mas a página dela ficou bloqueada. Desbloqueie a página ou tente suspender de novo.",
      );
    }
    return failed("suspend: profile", profileError);
  }

  for (const p of pages) expireTag(pageTag(p.slug));

  return done({
    adminId,
    action: "suspend_user",
    targetType: "profile",
    targetId: userId,
    details: {
      blocked_pages: pages.map((p) => p.slug),
      blocked_page_ids: pages.map((p) => p.id),
    },
  });
}

export async function reactivateUserAction(
  userId: string,
): Promise<AdminResult> {
  if (!uuidSchema.safeParse(userId).success) {
    return { ok: false, error: "Usuário inválido." };
  }
  const { userId: adminId } = await requireAdmin();
  const admin = createAdminClient();

  const { data: profile, error: readError } = await admin
    .from("profiles")
    .select("suspended_at")
    .eq("id", userId)
    .maybeSingle();
  if (readError) return failed("reactivate: read", readError);
  if (!profile) return { ok: false, error: "Conta não encontrada." };
  const suspendedAt = profile.suspended_at;
  if (!suspendedAt) return { ok: false, error: "Esta conta já está ativa." };

  // Only the pages the suspension took down; see suspendUserAction.
  const { data: pages, error: pagesError } = await admin
    .from("pages")
    .update({ blocked_at: null })
    .eq("owner_id", userId)
    .eq("blocked_at", suspendedAt)
    .select("id, slug");
  if (pagesError) return failed("reactivate: pages", pagesError);

  const { error: profileError } = await admin
    .from("profiles")
    .update({ suspended_at: null })
    .eq("id", userId);
  if (profileError) {
    if (pages.length > 0) {
      const { error: undoError } = await admin
        .from("pages")
        .update({ blocked_at: suspendedAt })
        .in(
          "id",
          pages.map((p) => p.id),
        );
      for (const p of pages) expireTag(pageTag(p.slug));
      if (undoError) {
        console.error("[admin] reactivate: undo pages:", undoError.message);
        revalidatePath("/admin", "layout");
        return failed(
          "reactivate: profile",
          profileError,
          "A página voltou ao ar, mas a conta continua suspensa. Tente reativar de novo.",
        );
      }
    }
    return failed("reactivate: profile", profileError);
  }

  for (const p of pages) expireTag(pageTag(p.slug));

  return done({
    adminId,
    action: "reactivate_user",
    targetType: "profile",
    targetId: userId,
    details: { unblocked_pages: pages.map((p) => p.slug) },
  });
}

/** Blocks a page and closes every open report about it. */
export async function blockPageAction(pageId: string): Promise<AdminResult> {
  if (!uuidSchema.safeParse(pageId).success) {
    return { ok: false, error: "Página inválida." };
  }
  const { userId: adminId } = await requireAdmin();
  const admin = createAdminClient();
  const now = new Date().toISOString();

  const { data: page, error } = await admin
    .from("pages")
    .update({ blocked_at: now })
    .eq("id", pageId)
    .select("id, slug")
    .maybeSingle();
  if (error) return failed("block page", error);
  if (!page) return { ok: false, error: "Página não encontrada." };
  expireTag(pageTag(page.slug));

  const { data: reports, error: reportsError } = await admin
    .from("reports")
    .update({ status: "actioned", resolved_at: now })
    .eq("page_id", page.id)
    .eq("status", "open")
    .select("id");
  if (reportsError) {
    console.error("[admin] block page: reports:", reportsError.message);
  }
  const reportIds = (reports ?? []).map((r) => r.id);

  const result = await done(
    {
      adminId,
      action: "block_page",
      targetType: "page",
      targetId: page.id,
      details: { slug: page.slug, report_ids: reportIds },
    },
    { reportIds },
  );
  return result.ok && reportsError
    ? {
        ...result,
        warning: "As denúncias dela continuam abertas em Moderação.",
      }
    : result;
}

/** `reopenReportIds` undoes a block: the reports it closed open again. */
export async function unblockPageAction(
  pageId: string,
  reopenReportIds: string[] = [],
): Promise<AdminResult> {
  if (
    !uuidSchema.safeParse(pageId).success ||
    !uuidListSchema.safeParse(reopenReportIds).success
  ) {
    return { ok: false, error: "Página inválida." };
  }
  const { userId: adminId } = await requireAdmin();
  const admin = createAdminClient();

  const { data: current, error: readError } = await admin
    .from("pages")
    .select("id, slug, profiles(suspended_at)")
    .eq("id", pageId)
    .maybeSingle();
  if (readError) return failed("unblock page: read", readError);
  if (!current) return { ok: false, error: "Página não encontrada." };
  const owner = Array.isArray(current.profiles)
    ? current.profiles[0]
    : current.profiles;
  if (owner?.suspended_at) {
    return {
      ok: false,
      error: "A conta está suspensa. Reative a conta para a página voltar.",
    };
  }

  const { error } = await admin
    .from("pages")
    .update({ blocked_at: null })
    .eq("id", pageId);
  if (error) return failed("unblock page", error);
  expireTag(pageTag(current.slug));

  let reopenFailed = false;
  if (reopenReportIds.length > 0) {
    const { error: reopenError } = await setReportsStatus(
      admin,
      reopenReportIds,
      "open",
      pageId,
    );
    if (reopenError) {
      reopenFailed = true;
      console.error("[admin] unblock page: reports:", reopenError.message);
    }
  }

  const result = await done({
    adminId,
    action: "unblock_page",
    targetType: "page",
    targetId: current.id,
    details: { slug: current.slug },
  });
  return result.ok && reopenFailed
    ? { ...result, warning: "As denúncias dela não foram reabertas." }
    : result;
}

/** Takes a link off the public page, or puts it back. */
export async function setLinkFlaggedAction(
  linkId: string,
  pageSlug: string,
  flagged: boolean,
): Promise<AdminResult> {
  if (!uuidSchema.safeParse(linkId).success) {
    return { ok: false, error: "Link inválido." };
  }
  const { userId: adminId } = await requireAdmin();
  const admin = createAdminClient();

  const { data: link, error } = await admin
    .from("links")
    .update({ flagged_at: flagged ? new Date().toISOString() : null })
    .eq("id", linkId)
    .select("title")
    .maybeSingle();
  if (error) return failed("flag link", error);
  if (!link) return { ok: false, error: "Este link não existe mais." };

  expireTag(linkTag(linkId));
  expireTag(pageTag(pageSlug));

  return done({
    adminId,
    action: flagged ? "flag_link" : "unflag_link",
    targetType: "link",
    targetId: linkId,
    details: { slug: pageSlug, title: link.title },
  });
}

function setReportsStatus(
  admin: AdminClient,
  reportIds: string[],
  status: "open" | "dismissed",
  pageId: string,
) {
  return admin
    .from("reports")
    .update({
      status,
      resolved_at: status === "open" ? null : new Date().toISOString(),
    })
    .in("id", reportIds)
    .eq("page_id", pageId)
    .select("id");
}

/** Dismisses or reopens the reports of one page. */
export async function setReportsDismissedAction(
  pageId: string,
  pageSlug: string,
  reportIds: string[],
  dismissed: boolean,
): Promise<AdminResult> {
  if (
    !uuidSchema.safeParse(pageId).success ||
    !uuidListSchema.nonempty().safeParse(reportIds).success
  ) {
    return { ok: false, error: "Denúncia inválida." };
  }
  const { userId: adminId } = await requireAdmin();
  const admin = createAdminClient();

  const { data, error } = await setReportsStatus(
    admin,
    reportIds,
    dismissed ? "dismissed" : "open",
    pageId,
  );
  if (error) return failed("reports status", error);
  if (data.length === 0) {
    return { ok: false, error: "Esta denúncia não existe mais." };
  }

  return done({
    adminId,
    action: dismissed ? "dismiss_report" : "reopen_report",
    targetType: "page",
    targetId: pageId,
    details: { slug: pageSlug, report_ids: data.map((r) => r.id) },
  });
}

/** Marks a suggestion as read, or as new again. */
export async function setFeedbackReviewedAction(
  feedbackId: string,
  reviewed: boolean,
): Promise<AdminResult> {
  if (!uuidSchema.safeParse(feedbackId).success) {
    return { ok: false, error: "Sugestão inválida." };
  }
  await requireAdmin();
  const { data, error } = await createAdminClient()
    .from("feedback")
    .update({ status: reviewed ? "reviewed" : "open" })
    .eq("id", feedbackId)
    .select("id")
    .maybeSingle();
  if (error) return failed("feedback status", error);
  if (!data) return { ok: false, error: "Esta sugestão não existe mais." };

  revalidatePath("/admin/feedback");
  return { ok: true };
}
