import { createHash, randomBytes, randomUUID } from "node:crypto";
import { recordEvent } from "./audit";
import { sql } from "./db";
import { hashPassword, passwordProblem, verifyPassword } from "./password";
import { requestHost, requestIsHttps } from "./site-url";

export type Account = {
  id: string;
  email: string;
  name: string;
  role: "owner" | "admin";
};

const COOKIE = "kin_session";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const DUMMY_HASH =
  "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function emailProblem(email: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) return "Indiquez une adresse e-mail valide.";
  return null;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "local";
}

export function rejectCrossSite(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return Response.json({ error: "Requête refusée." }, { status: 403 });
  }
  const origin = request.headers.get("origin");
  const host = requestHost(request);
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return Response.json({ error: "Requête refusée." }, { status: 403 });
      }
    } catch {
      return Response.json({ error: "Requête refusée." }, { status: 403 });
    }
  }
  return null;
}

export async function ensureAdmin(): Promise<void> {
  const email = normalizeEmail(process.env.ADMIN_EMAIL ?? "");
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || emailProblem(email) || passwordProblem(password)) return;
  const existing = await sql<{ id: string; password_hash: string; role: string }>(
    "select id, password_hash, role from users where email = $1",
    [email],
  );
  if (existing[0]) {
    const same = existing[0].role === "admin" && (await verifyPassword(password, existing[0].password_hash));
    if (same) return;
    await sql("update users set password_hash = $1, role = 'admin' where id = $2", [await hashPassword(password), existing[0].id]);
    return;
  }
  await sql("insert into users (id, email, name, password_hash, role) values ($1, $2, $3, $4, 'admin')", [
    randomUUID(),
    email,
    "Administration",
    await hashPassword(password),
  ]);
}

export async function registerAccount(name: string, email: string, password: string): Promise<Account | string> {
  const cleanName = name.trim();
  const cleanEmail = normalizeEmail(email);
  if (cleanName.length < 2 || cleanName.length > 60) return "Indiquez votre nom.";
  const emailError = emailProblem(cleanEmail);
  if (emailError) return emailError;
  const passwordError = passwordProblem(password);
  if (passwordError) return passwordError;
  await ensureAdmin();
  const taken = await sql<{ id: string }>("select id from users where email = $1", [cleanEmail]);
  if (taken[0]) return "Cette adresse a déjà un compte.";
  const account: Account = { id: randomUUID(), email: cleanEmail, name: cleanName, role: "owner" };
  await sql("insert into users (id, email, name, password_hash, role) values ($1, $2, $3, $4, 'owner')", [
    account.id,
    account.email,
    account.name,
    await hashPassword(password),
  ]);
  return account;
}

export async function loginAccount(email: string, password: string, ip: string): Promise<Account | Response> {
  await ensureAdmin();
  const cleanEmail = normalizeEmail(email);
  if (await lockedOut(cleanEmail, ip)) {
    await recordEvent("verrou", "Connexion bloquée après trop d’essais.", ip);
    return Response.json({ error: "Trop d’essais. Réessayez dans 15 minutes." }, { status: 429 });
  }
  const rows = await sql<{ id: string; email: string; name: string; role: string; password_hash: string }>(
    "select id, email, name, role, password_hash from users where email = $1",
    [cleanEmail],
  );
  const user = rows[0];
  const ok = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) {
    await sql("insert into login_attempts (id, email, ip) values ($1, $2, $3)", [randomUUID(), cleanEmail || "inconnu", ip]);
    await recordEvent("connexion", "Échec de connexion.", ip);
    return Response.json({ error: "E-mail ou mot de passe incorrect." }, { status: 401 });
  }
  await sql("delete from login_attempts where email = $1 or ip = $2", [cleanEmail, ip]);
  return { id: user.id, email: user.email, name: user.name, role: user.role === "admin" ? "admin" : "owner" };
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_MS).toISOString();
  await sql("insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)", [hashToken(token), userId, expires]);
  return token;
}

export async function readAccount(request: Request): Promise<Account | null> {
  const token = readCookie(request.headers.get("cookie"));
  if (!token) return null;
  const rows = await sql<{ id: string; email: string; name: string; role: string; expires_at: string | Date }>(
    `select users.id, users.email, users.name, users.role, sessions.expires_at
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
  return { id: row.id, email: row.email, name: row.name, role: row.role === "admin" ? "admin" : "owner" };
}

export async function destroySession(request: Request): Promise<void> {
  const token = readCookie(request.headers.get("cookie"));
  if (!token) return;
  await sql("delete from sessions where token_hash = $1", [hashToken(token)]);
}

export function sessionCookie(token: string, request: Request): string {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MS / 1000}${secureFlag(request)}`;
}

export function clearSessionCookie(request: Request): string {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag(request)}`;
}

export function publicAccount(account: Account) {
  return { id: account.id, email: account.email, name: account.name, role: account.role };
}

async function lockedOut(email: string, ip: string): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  const rows = await sql<{ count: string | number }>(
    `select count(*)::int as count from login_attempts
     where failed_at > $1 and (email = $2 or ip = $3)`,
    [since, email || "inconnu", ip],
  );
  return Number(rows[0]?.count ?? 0) >= MAX_FAILURES;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function readCookie(header: string | null): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) return rest.join("=") || null;
  }
  return null;
}

function secureFlag(request: Request): string {
  return requestIsHttps(request) ? "; Secure" : "";
}
