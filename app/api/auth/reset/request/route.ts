import { clientIp } from "@/lib/auth";
import { recordEvent } from "@/lib/audit";
import { rejectMutation } from "@/lib/guard";
import { requestPasswordReset } from "@/lib/reset";

export async function POST(request: Request) {
  const blocked = await rejectMutation(request, "reset", 5, 15 * 60 * 1000);
  if (blocked) return blocked;
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  if (!body) return Response.json({ error: "Formulaire illisible." }, { status: 400 });
  const token = await requestPasswordReset(String(body.email ?? ""));
  await recordEvent("reset", "Demande de réinitialisation.", clientIp(request));
  const payload: { ok: true; resetPath?: string } = { ok: true };
  const showLocalLink = process.env.NODE_ENV !== "production" || process.env.KIN_DEAL_LOCAL_RESET === "1";
  if (token && showLocalLink) payload.resetPath = `/mot-de-passe/nouveau?jeton=${token}`;
  return Response.json(payload, { headers: { "cache-control": "no-store" } });
}
