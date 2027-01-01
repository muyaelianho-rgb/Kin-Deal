import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";

export async function recordEvent(kind: string, detail: string, ip?: string): Promise<void> {
  await sql("insert into security_events (id, kind, detail, ip) values ($1, $2, $3, $4)", [
    randomUUID(),
    kind,
    detail.slice(0, 240),
    ip ?? null,
  ]);
}

export async function recentEvents(): Promise<
  { id: string; kind: string; detail: string; ip: string | null; created_at: string }[]
> {
  return sql(
    "select id, kind, detail, ip, created_at from security_events order by created_at desc limit 50",
  );
}
