export const ADMIN_PAGE_SIZE = 50;

export type SearchParams = Record<string, string | string[] | undefined>;

/** One value of the query string. */
export function param(params: SearchParams, key: string): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

/** Page number from the URL: 1 for anything that is not a valid page. */
export function pageNumber(value: string | undefined): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 10_000 ? n : 1;
}

/** First and last row of a page, as Supabase's range() wants them. */
export function pageBounds(page: number): [number, number] {
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  return [from, from + ADMIN_PAGE_SIZE - 1];
}

/** Same address with some parameters changed. Null removes one. */
export function withParams(
  path: string,
  params: SearchParams,
  patch: Record<string, string | null>,
): string {
  const next = new URLSearchParams();
  for (const key of Object.keys(params)) {
    const value = param(params, key);
    if (value && !(key in patch)) next.set(key, value);
  }
  for (const [key, value] of Object.entries(patch)) {
    if (value) next.set(key, value);
  }
  const query = next.toString();
  return query ? `${path}?${query}` : path;
}
