/** Lower case without accents, so "brasilia" finds "Brasília". */
function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Accepts a name, an e-mail, "@slug", "/slug" or the full page address. */
export function normalizeCompanyQuery(query: string): string {
  return fold(query.trim())
    .replace(/^(https?:\/\/)?(www\.|beta\.)?linkmural\.com\//, "")
    .replace(/^[@/]+/, "")
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "");
}

export function matchesCompany(
  fields: (string | null | undefined)[],
  query: string,
): boolean {
  const q = normalizeCompanyQuery(query);
  return !q || fold(fields.filter(Boolean).join(" ")).includes(q);
}
