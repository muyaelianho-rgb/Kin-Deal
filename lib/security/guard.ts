import { NextResponse } from "next/server";
import { recordEvent } from "@/lib/security/audit";
import { csrfMatches, readSession, SESSION_COOKIE, CSRF_COOKIE } from "@/lib/security/session";
import { clientIp } from "@/lib/security/validate";

const MAX_BODY = 2_500_000;

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status, headers: { "cache-control": "no-store" } });
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > MAX_BODY) return null;
  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function rejectCrossSite(request: Request): NextResponse | null {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return jsonError("Requête refusée.", 403);
  }
  return null;
}

export async function requireUser(request: Request, options?: { csrf?: boolean; admin?: boolean }) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return { response: crossSite };
  const token = request.headers.get("cookie")?.match(/(?:^|;\s*)kd_session=([^;]+)/)?.[1];
  const session = await readSession(token ? decodeURIComponent(token) : undefined);
  if (!session) {
    await recordEvent("auth_required", "route protégée sans session", clientIp(request));
    return { response: jsonError("Connectez-vous pour continuer.", 401) };
  }
  if (options?.csrf !== false) {
    const cookieToken = request.headers.get("cookie")?.match(/(?:^|;\s*)kd_csrf=([^;]+)/)?.[1];
    const headerToken = request.headers.get("x-csrf-token") ?? undefined;
    if (!csrfMatches(session.csrfHash, cookieToken ? decodeURIComponent(cookieToken) : undefined, headerToken)) {
      await recordEvent("csrf_rejected", "jeton csrf absent ou invalide", clientIp(request));
      return { response: jsonError("Requête refusée.", 403) };
    }
  }
  if (options?.admin && session.role !== "admin") {
    await recordEvent("admin_denied", "accès admin refusé", clientIp(request));
    return { response: jsonError("Introuvable.", 404) };
  }
  return { user: session };
}

export { SESSION_COOKIE, CSRF_COOKIE };
