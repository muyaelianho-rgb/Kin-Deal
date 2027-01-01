import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";

export async function recordEvent(kind: string, detail: string, ip?: string): Promise<void> {
  await sql("insert into security_events (id, kind, detail, ip) values ($1, $2, $3, $4)", [
    randomUUID(),
    kind.slice(0, 40),
    detail.slice(0, 240),
    ip ?? null,
  ]);
}
