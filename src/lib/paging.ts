/**
 * Supabase returns at most 1,000 rows per request. Tutors with years of history have
 * more payments than that, and silently missing rows would show up as fake dues.
 * This keeps asking for the next 1,000 until a short page comes back.
 *
 * `fetchPage(from, to)` must use a stable order (e.g. .order("id")) so pages don't overlap.
 */
export async function fetchAllPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
  pageSize = 1000,
  maxRows = 200_000,
): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; from < maxRows; from += pageSize) {
    const { data, error } = await fetchPage(from, from + pageSize - 1);
    if (error) throw error;
    const rows = data ?? [];
    all.push(...rows);
    if (rows.length < pageSize) return all;
  }
  return all;
}
