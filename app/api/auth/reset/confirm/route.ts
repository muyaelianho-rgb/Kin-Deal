import { clientIp } from "@/lib/auth";
import { recordEvent } from "@/lib/audit";
import { rejectMutation } from "@/lib/guard";
import { confirmPasswordReset } from "@/lib/reset";

export async function POST(request: Request) {
  const blocked = await rejectMutation(request, "reset-confirm", 8, 15 * 60 * 1000);
  if (blocked) return blocked;
  const body = (await request.json().catch(() => null)) as { token?: unknown; password?: unknown } | null;
  if (!body) return Response.json({ error: "Formulaire illisible." }, { status: 400 });
  const error = await confirmPasswordReset(String(body.token ?? ""), String(body.password ?? ""));
  if (error) {
    await recordEvent("reset-refuse", "Lien de réinitialisation refusé.", clientIp(request));
    return Response.json({ error }, { status: 400 });
  }
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
