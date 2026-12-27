import { clearSessionCookie, destroySession, rejectCrossSite } from "@/lib/auth";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  await destroySession(request);
  return Response.json({ ok: true }, { headers: { "set-cookie": clearSessionCookie(), "cache-control": "private, no-store" } });
}
