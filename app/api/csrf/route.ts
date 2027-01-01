import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { randomToken } from "@/lib/security/crypto";
import { CSRF_COOKIE, csrfCookie } from "@/lib/security/session";

export async function GET() {
  const jar = await cookies();
  const existing = jar.get(CSRF_COOKIE)?.value;
  const token = existing && existing.length > 20 ? existing : randomToken();
  const response = NextResponse.json({ token }, { headers: { "cache-control": "no-store" } });
  if (!existing) response.cookies.set(csrfCookie(token));
  return response;
}
