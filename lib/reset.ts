import { createHash, randomBytes, randomUUID } from "node:crypto";
import { emailProblem, normalizeEmail } from "@/lib/auth";
import { sql } from "@/lib/db";
import { hashPassword, passwordProblem } from "@/lib/password";
import { resetLinkOpen } from "@/lib/reset-link";

const RESET_MS = 30 * 60 * 1000;

export async function requestPasswordReset(email: string): Promise<string | null> {
  const cleanEmail = normalizeEmail(email);
  if (emailProblem(cleanEmail)) return null;
  const users = await sql<{ id: string }>("select id from users where email = $1", [cleanEmail]);
  const user = users[0];
  if (!user) return null;
  await sql("update password_resets set used_at = now() where user_id = $1 and used_at is null", [user.id]);
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + RESET_MS).toISOString();
  await sql("insert into password_resets (id, user_id, token_hash, expires_at) values ($1, $2, $3, $4)", [
    randomUUID(),
    user.id,
    hashToken(token),
    expires,
  ]);
  return token;
}

export async function confirmPasswordReset(token: string, password: string): Promise<string | null> {
  const problem = passwordProblem(password);
  if (problem) return problem;
  if (token.length < 20 || token.length > 80) return "Ce lien n’est plus valable.";
  const rows = await sql<{ id: string; user_id: string; expires_at: string | Date; used_at: string | Date | null }>(
    "select id, user_id, expires_at, used_at from password_resets where token_hash = $1",
    [hashToken(token)],
  );
  const row = rows[0];
  if (!row || !resetLinkOpen(row.expires_at, row.used_at)) {
    return "Ce lien n’est plus valable.";
  }
  await sql("update users set password_hash = $1 where id = $2", [await hashPassword(password), row.user_id]);
  await sql("update password_resets set used_at = now() where id = $1", [row.id]);
  await sql("delete from sessions where user_id = $1", [row.user_id]);
  return null;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
