import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { adminEmail } from "@/lib/env";
import { hashToken, randomToken, safeEqual } from "@/lib/security/crypto";

export const SESSION_COOKIE = "kd_session";
export const CSRF_COOKIE = "kd_csrf";
const SESSION_DAYS = 7;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: "member" | "admin";
};

function cookieSecure(): boolean {
  return process.env.NODE_ENV === "production";
}

export function sessionCookie(token: string) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export function csrfCookie(token: string) {
  return {
    name: CSRF_COOKIE,
    value: token,
    httpOnly: false,
    secure: cookieSecure(),
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export async function createSession(userId: string): Promise<{ token: string; csrf: string }> {
  const token = randomToken();
  const csrf = randomToken();
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await sql(
    "insert into sessions (id, user_id, token_hash, csrf_hash, expires_at) values ($1, $2, $3, $4, $5)",
    [randomUUID(), userId, hashToken(token), hashToken(csrf), expires],
  );
  return { token, csrf };
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return;
  await sql("delete from sessions where token_hash = $1", [hashToken(token)]);
}

export async function readSession(token: string | undefined): Promise<(SessionUser & { csrfHash: string }) | null> {
  if (!token) return null;
  const rows = await sql<{
    id: string;
    email: string;
    name: string;
    role: string;
    csrf_hash: string;
    expires_at: string | Date;
  }>(
    `select users.id, users.email, users.name, users.role, sessions.csrf_hash, sessions.expires_at
     from sessions join users on users.id = sessions.user_id
     where sessions.token_hash = $1`,
    [hashToken(token)],
  );
  const row = rows[0];
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await sql("delete from sessions where token_hash = $1", [hashToken(token)]);
    return null;
  }
  const configuredAdmin = adminEmail();
  const role = configuredAdmin !== "" && row.email === configuredAdmin ? "admin" : row.role === "admin" ? "admin" : "member";
  return { id: row.id, email: row.email, name: row.name, role, csrfHash: row.csrf_hash };
}

export async function currentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const session = await readSession(jar.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  return { id: session.id, email: session.email, name: session.name, role: session.role };
}

export function csrfMatches(sessionCsrfHash: string, cookieToken: string | undefined, headerToken: string | undefined): boolean {
  if (!cookieToken || !headerToken) return false;
  if (!safeEqual(cookieToken, headerToken)) return false;
  return safeEqual(hashToken(cookieToken), sessionCsrfHash);
}
