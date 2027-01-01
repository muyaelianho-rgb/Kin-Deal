import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { recordEvent } from "@/lib/security/audit";
import { anonymousCsrfOk } from "@/lib/security/anonymous-csrf";
import { hashPassword, hashToken } from "@/lib/security/crypto";
import { jsonError, readJson, rejectCrossSite } from "@/lib/security/guard";
import { clientIp } from "@/lib/security/validate";

export async function POST(request: Request) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!anonymousCsrfOk(request)) return jsonError("Requête refusée.", 403);
  const body = await readJson(request);
  const token = typeof body?.token === "string" ? body.token : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (password.length < 10 || password.length > 128) {
    return NextResponse.json({ errors: { password: "Le mot de passe doit contenir entre 10 et 128 caractères." } }, { status: 400 });
  }
  const rows = await sql<{ id: string; user_id: string; expires_at: string | Date; used_at: string | null }>(
    "select id, user_id, expires_at, used_at from password_resets where token_hash = $1",
    [hashToken(token)],
  );
  const reset = rows[0];
  if (!reset || reset.used_at || new Date(reset.expires_at).getTime() <= Date.now()) {
    await recordEvent("reset_rejected", "lien expiré ou déjà utilisé", clientIp(request));
    return jsonError("Ce lien n’est plus valable.", 400);
  }
  await sql("update users set password_hash = $1 where id = $2", [await hashPassword(password), reset.user_id]);
  await sql("update password_resets set used_at = now() where id = $1", [reset.id]);
  await sql("delete from sessions where user_id = $1", [reset.user_id]);
  await recordEvent("reset_completed", "mot de passe remplacé", clientIp(request));
  return NextResponse.json({ ok: true });
}
