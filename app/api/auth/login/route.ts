import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { recordEvent } from "@/lib/security/audit";
import { anonymousCsrfOk } from "@/lib/security/anonymous-csrf";
import { verifyPassword } from "@/lib/security/crypto";
import { jsonError, readJson, rejectCrossSite } from "@/lib/security/guard";
import { takeRateLimit } from "@/lib/security/rate-limit";
import { createSession, csrfCookie, sessionCookie } from "@/lib/security/session";
import { clientIp, normalizeEmail, validateLogin } from "@/lib/security/validate";

export async function POST(request: Request) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!anonymousCsrfOk(request)) {
    await recordEvent("csrf_rejected", "connexion sans jeton csrf", clientIp(request));
    return jsonError("Requête refusée.", 403);
  }
  const ip = clientIp(request);
  const body = await readJson(request);
  if (!body) return jsonError("Formulaire invalide.", 400);
  const errors = validateLogin(body);
  if (Object.keys(errors).length > 0) return NextResponse.json({ errors }, { status: 400 });

  const email = normalizeEmail(String(body.email));
  if (!(await takeRateLimit(`login:${ip}:${email}`, 5, 15 * 60 * 1000))) {
    await recordEvent("rate_limited", "connexion trop fréquente", ip);
    return jsonError("Trop de tentatives. Réessayez plus tard.", 429);
  }

  const rows = await sql<{ id: string; password_hash: string }>(
    "select id, password_hash from users where email = $1",
    [email],
  );
  const user = rows[0];
  const ok = user ? await verifyPassword(String(body.password), user.password_hash) : false;
  if (!user || !ok) {
    await recordEvent("login_failed", "échec de connexion", ip);
    return jsonError("E-mail ou mot de passe incorrect.", 401);
  }

  const session = await createSession(user.id);
  await recordEvent("login", "connexion réussie", ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie(session.token));
  response.cookies.set(csrfCookie(session.csrf));
  return response;
}
