import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getProperty } from "@/lib/properties";
import { jsonError, readJson, requireUser } from "@/lib/security/guard";
import { priceMatchesCatalog } from "@/lib/security/prices";
import { validateMessage } from "@/lib/security/validate";
import { recordEvent } from "@/lib/security/audit";
import { clientIp } from "@/lib/security/validate";

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  const body = await readJson(request);
  const propertyId = typeof body?.propertyId === "string" ? body.propertyId : "";
  const message = validateMessage(body?.message);
  const property = getProperty(propertyId);
  if (!property || property.deal !== "location" || !message) return jsonError("Demande invalide.", 400);
  if (!priceMatchesCatalog(propertyId, body?.price)) {
    await recordEvent("price_mismatch", "prix refusé pour une demande", clientIp(request));
    return jsonError("Le prix ne correspond pas à l’annonce.", 400);
  }
  const id = randomUUID();
  await sql(
    "insert into maintenance_requests (id, user_id, property_id, message) values ($1, $2, $3, $4)",
    [id, auth.user.id, propertyId, message],
  );
  return NextResponse.json({ ok: true, id });
}
