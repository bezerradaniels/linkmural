type QueryResult = { error: { message: string } | null };

/**
 * Admin screens must not show a failed query as an empty list. Throws when any
 * result has an error, so `admin/error.tsx` takes over the page.
 */
export function assertLoaded(where: string, ...results: QueryResult[]): void {
  const failed = results.find((r) => r.error);
  if (!failed?.error) return;
  console.error(`[admin] ${where}:`, failed.error.message);
  throw new Error(`Admin data failed to load: ${where}`);
}
