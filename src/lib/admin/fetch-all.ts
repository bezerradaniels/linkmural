type Page<T> = { data: T[] | null; error: { message: string } | null };

/** Supabase answers at most 1000 rows per request, whatever the limit asked. */
const PAGE_SIZE = 1000;

/**
 * Reads a whole table, page by page. The query must have a stable order, or
 * rows can repeat or go missing between pages. `truncated` is true when `max`
 * was reached, so the screen can say that something was left out.
 */
export async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<Page<T>>,
  max = 50_000,
): Promise<{
  data: T[];
  error: { message: string } | null;
  truncated: boolean;
}> {
  const data: T[] = [];
  while (data.length < max) {
    const from = data.length;
    const size = Math.min(PAGE_SIZE, max - from);
    const res = await page(from, from + size - 1);
    if (res.error) return { data, error: res.error, truncated: false };
    const rows = res.data ?? [];
    data.push(...rows);
    if (rows.length < size) return { data, error: null, truncated: false };
  }
  return { data, error: null, truncated: true };
}
