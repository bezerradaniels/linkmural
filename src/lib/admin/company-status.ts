export type CompanyStatusKey =
  "suspended" | "blocked" | "published" | "draft" | "no_page";

export type CompanyStatus = {
  key: CompanyStatusKey;
  label: string;
  dot: "positive" | "warning" | "negative" | "off";
};

/** One status per company. What takes the page off the air always wins. */
export function companyStatus(row: {
  suspended_at: string | null;
  blocked: boolean;
  published: boolean;
  slug: string | null;
}): CompanyStatus {
  if (row.suspended_at)
    return { key: "suspended", label: "Suspensa", dot: "negative" };
  if (row.blocked)
    return { key: "blocked", label: "Bloqueada", dot: "negative" };
  if (row.published)
    return { key: "published", label: "Publicada", dot: "positive" };
  if (row.slug) return { key: "draft", label: "Rascunho", dot: "warning" };
  return { key: "no_page", label: "Sem página", dot: "off" };
}
