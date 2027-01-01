import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getProperty } from "@/lib/properties";
import { jsonError, readJson, requireUser } from "@/lib/security/guard";

const KINDS = new Set(["saved", "tour", "lease"]);

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  const body = await readJson(request);
  const propertyId = typeof body?.propertyId === "string" ? body.propertyId : "";
  const kind = typeof body?.kind === "string" ? body.kind : "";
  const active = body?.active === true;
  if (!getProperty(propertyId) || !KINDS.has(kind)) return jsonError("Bien inconnu.", 400);

  if (kind === "lease") {
    const property = getProperty(propertyId);
    if (property?.deal !== "location") return jsonError("Ce bien n’est pas une location.", 400);
    if (active) {
      await sql(
        `insert into lease_follows (user_id, property_id) values ($1, $2)
         on conflict (user_id) do update set property_id = excluded.property_id`,
        [auth.user.id, propertyId],
      );
    } else {
      await sql("delete from lease_follows where user_id = $1 and property_id = $2", [auth.user.id, propertyId]);
    }
    return NextResponse.json({ ok: true });
  }

  if (active) {
    await sql(
      `insert into saved_items (user_id, property_id, kind) values ($1, $2, $3)
       on conflict do nothing`,
      [auth.user.id, propertyId, kind],
    );
  } else {
    await sql("delete from saved_items where user_id = $1 and property_id = $2 and kind = $3", [
      auth.user.id,
      propertyId,
      kind,
    ]);
  }
  return NextResponse.json({ ok: true });
}
