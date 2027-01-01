import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";

export async function tooMany(bucket: string, ip: string, max: number, windowMs: number): Promise<boolean> {
  const since = new Date(Date.now() - windowMs).toISOString();
  await sql("delete from rate_hits where hit_at < $1", [new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()]);
  const rows = await sql<{ count: string | number }>(
    "select count(*)::int as count from rate_hits where bucket = $1 and ip = $2 and hit_at > $3",
    [bucket, ip, since],
  );
  if (Number(rows[0]?.count ?? 0) >= max) return true;
  await sql("insert into rate_hits (id, bucket, ip) values ($1, $2, $3)", [randomUUID(), bucket, ip]);
  return false;
}
