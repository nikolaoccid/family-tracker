import type { CursorPart } from '../../common/pagination/pagination';

export interface HistoryFilter {
  startDate?: string;
  endDate?: string;
}

/**
 * SQL for one point per distinct coordinate (newest timestamp wins). Other family members only
 * see points the owner allowed them to see when reporting.
 */
export function buildHistoryQuery(
  viewerId: string,
  userId: string,
  filter: HistoryFilter,
  after: CursorPart[] | undefined,
  rowLimit: number,
): { sql: string; params: unknown[] } {
  const params: unknown[] = [userId];
  const next = (value: unknown) => `$${params.push(value)}`;
  let where = `"user_id" = $1`;

  if (viewerId !== userId) where += ` AND ${next(viewerId)} = ANY(string_to_array(who_can_see_location, ','))`;
  if (filter.startDate) where += ` AND timestamp >= ${next(new Date(filter.startDate).toISOString())}`;
  if (filter.endDate) {
    const exclusiveEnd = new Date(filter.endDate);
    exclusiveEnd.setDate(exclusiveEnd.getDate() + 1);
    where += ` AND timestamp < ${next(exclusiveEnd.toISOString())}`;
  }
  if (after) where += ` AND (latitude, longitude) > (${next(after[0])}::float8, ${next(after[1])}::float8)`;

  const sql = `SELECT DISTINCT ON (latitude, longitude) * FROM location_history
       WHERE ${where}
       ORDER BY latitude, longitude, timestamp DESC
       LIMIT ${next(rowLimit)}`;
  return { sql, params };
}
