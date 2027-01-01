import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { recordEvent } from "@/lib/security/audit";
import { anonymousCsrfOk } from "@/lib/security/anonymous-csrf";
import { hashPassword } from "@/lib/security/crypto";
import { jsonError, readJson, rejectCrossSite } from "@/lib/security/guard";
import { takeRateLimit } from "@/lib/security/rate-limit";
import { createSession, csrfCookie, sessionCookie } from "@/lib/security/session";
import { clientIp, normalizeEmail, validateRegistration } from "@/lib/security/validate";

export async function POST(request: Request) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!anonymousCsrfOk(request)) {
    await recordEvent("csrf_rejected", "inscription sans jeton csrf", clientIp(request));
    return jsonError("Requête refusée.", 403);
  }
  const ip = clientIp(request);
  if (!(await takeRateLimit(`register:${ip}`, 5, 60 * 60 * 1000))) {
    await recordEvent("rate_limited", "inscription trop fréquente", ip);
    return jsonError("Trop de tentatives. Réessayez plus tard.", 429);
  }
  const body = await readJson(request);
  if (!body) return jsonError("Formulaire invalide.", 400);
  const errors = validateRegistration(body);
  if (Object.keys(errors).length > 0) return NextResponse.json({ errors }, { status: 400 });

  const email = normalizeEmail(String(body.email));
  const existing = await sql("select id from users where email = $1", [email]);
  if (existing.length > 0) return jsonError("Un compte existe déjà avec cette adresse.", 409);

  const id = randomUUID();
  await sql("insert into users (id, email, name, password_hash, role) values ($1, $2, $3, $4, 'member')", [
    id,
    email,
    String(body.name).trim(),
    await hashPassword(String(body.password)),
  ]);
  const session = await createSession(id);
  await recordEvent("register", "compte créé", ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie(session.token));
  response.cookies.set(csrfCookie(session.csrf));
  return response;
}
