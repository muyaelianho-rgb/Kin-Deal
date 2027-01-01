import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { recordEvent } from "@/lib/security/audit";
import { anonymousCsrfOk } from "@/lib/security/anonymous-csrf";
import { hashToken, randomToken } from "@/lib/security/crypto";
import { jsonError, readJson, rejectCrossSite } from "@/lib/security/guard";
import { takeRateLimit } from "@/lib/security/rate-limit";
import { clientIp, normalizeEmail } from "@/lib/security/validate";

const RESET_MS = 30 * 60 * 1000;

export async function POST(request: Request) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!anonymousCsrfOk(request)) return jsonError("Requête refusée.", 403);
  const ip = clientIp(request);
  if (!(await takeRateLimit(`reset:${ip}`, 3, 60 * 60 * 1000))) {
    await recordEvent("rate_limited", "réinitialisation trop fréquente", ip);
    return jsonError("Trop de tentatives. Réessayez plus tard.", 429);
  }
  const body = await readJson(request);
  const email = typeof body?.email === "string" ? normalizeEmail(body.email) : "";
  const generic = { ok: true, message: "Si un compte existe, un lien valable 30 minutes a été créé." };
  if (!email) return NextResponse.json(generic);

  const users = await sql<{ id: string }>("select id from users where email = $1", [email]);
  const user = users[0];
  if (!user) {
    await recordEvent("reset_unknown", "réinitialisation demandée", ip);
    return NextResponse.json(generic);
  }

  const token = randomToken();
  await sql(
    "insert into password_resets (id, user_id, token_hash, expires_at) values ($1, $2, $3, $4)",
    [randomUUID(), user.id, hashToken(token), new Date(Date.now() + RESET_MS).toISOString()],
  );
  await recordEvent("reset_requested", "lien de réinitialisation créé", ip);

  const local = process.env.NODE_ENV !== "production" && (process.env.CURSOR_APP_ID?.trim() ?? "") === "";
  if (local) {
    return NextResponse.json({ ...generic, resetPath: `/mot-de-passe?token=${token}` });
  }
  return NextResponse.json(generic);
}
