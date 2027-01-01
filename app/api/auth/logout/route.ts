import { NextResponse } from "next/server";
import { jsonError, requireUser } from "@/lib/security/guard";
import { CSRF_COOKIE, destroySession, SESSION_COOKIE } from "@/lib/security/session";

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response ?? jsonError("Connectez-vous pour continuer.", 401);
  const token = request.headers.get("cookie")?.match(/(?:^|;\s*)kd_session=([^;]+)/)?.[1];
  await destroySession(token ? decodeURIComponent(token) : undefined);
  const response = NextResponse.json({ ok: true });
  response.cookies.set({ name: SESSION_COOKIE, value: "", path: "/", maxAge: 0 });
  response.cookies.set({ name: CSRF_COOKIE, value: "", path: "/", maxAge: 0 });
  return response;
}
