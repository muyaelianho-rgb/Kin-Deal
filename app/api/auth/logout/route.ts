import { clearSessionCookie, destroySession } from "@/lib/auth";
import { rejectMutation } from "@/lib/guard";

export async function POST(request: Request) {
  const blocked = await rejectMutation(request, "logout", 30, 15 * 60 * 1000);
  if (blocked) return blocked;
  await destroySession(request);
  return Response.json({ ok: true }, { headers: { "set-cookie": clearSessionCookie(request), "cache-control": "private, no-store" } });
}
