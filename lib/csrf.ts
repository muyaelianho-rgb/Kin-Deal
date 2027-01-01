import { randomBytes, timingSafeEqual } from "node:crypto";

export const CSRF_COOKIE = "kin_csrf";

export function newCsrfToken(): string {
  return randomBytes(32).toString("base64url");
}

export function csrfCookie(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${CSRF_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secure}`;
}

export function csrfOk(request: Request): boolean {
  const header = request.headers.get("x-csrf-token") ?? "";
  const cookie = readNamedCookie(request.headers.get("cookie"), CSRF_COOKIE);
  if (header.length < 20 || cookie.length !== header.length) return false;
  return timingSafeEqual(Buffer.from(header), Buffer.from(cookie));
}

export function readNamedCookie(header: string | null, name: string): string {
  if (!header) return "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
}
