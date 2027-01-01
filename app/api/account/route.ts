import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/security/guard";
import { currentUser } from "@/lib/security/session";

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ user: null }, { headers: { "cache-control": "private, no-store" } });
  const saved = await sql<{ property_id: string; kind: string }>(
    "select property_id, kind from saved_items where user_id = $1",
    [user.id],
  );
  const lease = await sql<{ property_id: string }>("select property_id from lease_follows where user_id = $1", [user.id]);
  const requests = await sql<{ id: string; property_id: string; message: string; created_at: string }>(
    "select id, property_id, message, created_at from maintenance_requests where user_id = $1 order by created_at desc",
    [user.id],
  );
  void request;
  return NextResponse.json(
    {
      user: { name: user.name, email: user.email, role: user.role },
      savedIds: saved.filter((row) => row.kind === "saved").map((row) => row.property_id),
      tourIds: saved.filter((row) => row.kind === "tour").map((row) => row.property_id),
      leaseId: lease[0]?.property_id ?? null,
      requests: requests.map((row) => ({
        id: row.id,
        propertyId: row.property_id,
        message: row.message,
        createdAt: row.created_at,
      })),
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  return NextResponse.json({ ok: true });
}
