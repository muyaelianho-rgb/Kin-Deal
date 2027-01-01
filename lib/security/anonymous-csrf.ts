import { CSRF_COOKIE } from "@/lib/security/session";
import { safeEqual } from "@/lib/security/crypto";

export function anonymousCsrfOk(request: Request): boolean {
  const cookie = request.headers.get("cookie")?.match(/(?:^|;\s*)kd_csrf=([^;]+)/)?.[1];
  const header = request.headers.get("x-csrf-token");
  if (!cookie || !header) return false;
  return safeEqual(decodeURIComponent(cookie), header);
}

export { CSRF_COOKIE };
