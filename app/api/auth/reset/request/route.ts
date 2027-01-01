import { clientIp, normalizeEmail } from "@/lib/auth";
import { recordEvent } from "@/lib/audit";
import { rejectMutation } from "@/lib/guard";
import { mailConfigured, sendResetEmail } from "@/lib/mail";
import { requestPasswordReset } from "@/lib/reset";
import { requestOrigin } from "@/lib/site-url";

export async function POST(request: Request) {
  const blocked = await rejectMutation(request, "reset", 5, 15 * 60 * 1000);
  if (blocked) return blocked;
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  if (!body) return Response.json({ error: "Formulaire illisible." }, { status: 400 });
  const token = await requestPasswordReset(String(body.email ?? ""));
  await recordEvent("reset", "Demande de réinitialisation.", clientIp(request));
  const showLocalLink = process.env.NODE_ENV !== "production" || process.env.KIN_DEAL_LOCAL_RESET === "1";
  const payload: { ok: true; resetPath?: string; mailReady: boolean } = {
    ok: true,
    mailReady: showLocalLink || mailConfigured(),
  };
  if (token && showLocalLink) payload.resetPath = `/mot-de-passe/nouveau?jeton=${token}`;
  else if (token && mailConfigured()) {
    const link = `${requestOrigin(request)}/mot-de-passe/nouveau?jeton=${encodeURIComponent(token)}`;
    const sent = await sendResetEmail(normalizeEmail(String(body.email ?? "")), link).catch(() => false);
    if (!sent) await recordEvent("reset", "E-mail de réinitialisation non envoyé.", clientIp(request));
  }
  return Response.json(payload, { headers: { "cache-control": "no-store" } });
}
