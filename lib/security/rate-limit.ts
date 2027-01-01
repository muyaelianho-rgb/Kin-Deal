import { sql } from "@/lib/db";

export async function takeRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const now = new Date();
  const rows = await sql<{ count: number; reset_at: string | Date }>(
    "select count, reset_at from rate_limits where key = $1",
    [key],
  );
  const current = rows[0];
  if (!current || new Date(current.reset_at).getTime() <= now.getTime()) {
    await sql(
      `insert into rate_limits (key, count, reset_at) values ($1, 1, $2)
       on conflict (key) do update set count = 1, reset_at = excluded.reset_at`,
      [key, new Date(now.getTime() + windowMs).toISOString()],
    );
    return true;
  }
  if (current.count >= limit) return false;
  await sql("update rate_limits set count = count + 1 where key = $1", [key]);
  return true;
}
