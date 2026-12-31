import { companyHref } from "@/lib/admin/company-filters";
import { siteHref } from "@/lib/redirect";

export const ACTION_LABELS: Record<string, string> = {
  suspend_user: "Conta suspensa",
  reactivate_user: "Conta reativada",
  block_page: "Página bloqueada",
  unblock_page: "Página desbloqueada",
  flag_link: "Link tirado do ar",
  unflag_link: "Link restaurado",
  dismiss_report: "Denúncia descartada",
  reopen_report: "Denúncia reaberta",
};

export type AuditTarget = {
  name: string;
  /** Null when the target is gone. */
  href: string | null;
  external: boolean;
};

type Entry = { target_type: string; target_id: string; details: unknown };

const text = (value: unknown) =>
  typeof value === "string" && value.trim() ? value : null;

/** Who or what an action was about, in words instead of an id. */
export function auditTarget(
  entry: Entry,
  names: {
    accounts: Map<string, string>;
    /** Page id to its current address. */
    slugs: Map<string, string>;
    /** Report id to its page address: old entries only have the report. */
    reportSlugs: Map<string, string>;
  },
): AuditTarget {
  if (entry.target_type === "profile") {
    const name = names.accounts.get(entry.target_id);
    return name
      ? { name, href: companyHref(entry.target_id), external: false }
      : { name: "Conta excluída", href: null, external: false };
  }

  const details = (entry.details ?? {}) as Record<string, unknown>;
  const current =
    names.slugs.get(entry.target_id) ?? names.reportSlugs.get(entry.target_id);
  const slug = current ?? text(details.slug);
  if (!slug) return { name: "Página excluída", href: null, external: false };
  const title = text(details.title);
  return {
    name: title ? `“${title}” em /${slug}` : `/${slug}`,
    href: siteHref(`/${slug}`),
    external: true,
  };
}
