import { clientIp, createSession, loginAccount, publicAccount, rejectCrossSite, sessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  if (!body) return Response.json({ error: "Formulaire illisible." }, { status: 400 });
  const result = await loginAccount(String(body.email ?? ""), String(body.password ?? ""), clientIp(request));
  if (result instanceof Response) return result;
  const token = await createSession(result.id);
  return Response.json(
    { user: publicAccount(result) },
    { headers: { "set-cookie": sessionCookie(token), "cache-control": "private, no-store" } },
  );
}
