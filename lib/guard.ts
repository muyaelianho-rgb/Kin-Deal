import { clientIp, rejectCrossSite } from "@/lib/auth";
import { recordEvent } from "@/lib/audit";
import { csrfOk } from "@/lib/csrf";
import { tooMany } from "@/lib/rate-limit";

const MAX_BODY = 500_000;

export function bodyTooLarge(request: Request): Response | null {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > MAX_BODY) {
    return Response.json({ error: "Le formulaire est trop volumineux." }, { status: 413 });
  }
  return null;
}

export async function rejectMutation(
  request: Request,
  bucket: string,
  max: number,
  windowMs: number,
): Promise<Response | null> {
  const oversized = bodyTooLarge(request);
  if (oversized) return oversized;

  const ip = clientIp(request);
  const cross = rejectCrossSite(request);
  if (cross) {
    await recordEvent("origine", "Requête refusée hors du site.", ip);
    return cross;
  }
  if (!csrfOk(request)) {
    await recordEvent("csrf", "Jeton de formulaire absent ou invalide.", ip);
    return Response.json({ error: "Requête refusée." }, { status: 403 });
  }
  if (await tooMany(bucket, ip, max, windowMs)) {
    await recordEvent("limite", `Trop de requêtes sur ${bucket}.`, ip);
    return Response.json({ error: "Trop de requêtes. Réessayez plus tard." }, { status: 429 });
  }
  return null;
}
