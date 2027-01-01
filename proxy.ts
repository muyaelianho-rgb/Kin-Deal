import { NextResponse, type NextRequest } from "next/server";
import { isLocalHost, safeHost } from "@/lib/site-url";

const MAX_BODY = 500_000;
const BLOCKED = [/^\/\.env/i, /^\/\.git/i, /^\/package(-lock)?\.json$/i, /^\/migrations(\/|$)/i, /^\/scripts(\/|$)/i];

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (BLOCKED.some((pattern) => pattern.test(path))) {
    return new NextResponse("Introuvable.", { status: 404 });
  }

  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > MAX_BODY) return new NextResponse("Corps trop volumineux.", { status: 413 });

  const forwarded = request.headers.get("x-forwarded-proto");
  const host = safeHost(request.headers.get("x-forwarded-host")) || safeHost(request.headers.get("host"));
  if (forwarded === "http" && host && !isLocalHost(host)) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.host = host;
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Content-Security-Policy", contentSecurityPolicy());
  if (forwarded === "https" || process.env.NODE_ENV === "production") {
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  }
  return response;
}

function contentSecurityPolicy(): string {
  const script = process.env.NODE_ENV === "production" ? "'self' 'unsafe-inline'" : "'self' 'unsafe-inline' 'unsafe-eval'";
  const connect = process.env.NODE_ENV === "production" ? "'self'" : "'self' ws:";
  return `default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src ${script}; font-src 'self'; connect-src ${connect}; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
