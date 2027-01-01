import { CSRF_COOKIE, csrfCookie, newCsrfToken, readNamedCookie } from "@/lib/csrf";
import { requestIsHttps } from "@/lib/site-url";

export async function GET(request: Request) {
  const existing = readNamedCookie(request.headers.get("cookie"), CSRF_COOKIE);
  const token = existing.length > 20 ? existing : newCsrfToken();
  const headers = new Headers({ "cache-control": "no-store" });
  if (existing.length <= 20) headers.set("set-cookie", csrfCookie(token, requestIsHttps(request)));
  return Response.json({ token }, { headers });
}
