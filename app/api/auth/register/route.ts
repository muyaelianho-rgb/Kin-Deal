import { createSession, publicAccount, registerAccount, sessionCookie } from "@/lib/auth";
import { rejectMutation } from "@/lib/guard";

export async function POST(request: Request) {
  const blocked = await rejectMutation(request, "register", 8, 60 * 60 * 1000);
  if (blocked) return blocked;
  const body = (await request.json().catch(() => null)) as { name?: unknown; email?: unknown; password?: unknown } | null;
  if (!body) return Response.json({ error: "Formulaire illisible." }, { status: 400 });
  const result = await registerAccount(String(body.name ?? ""), String(body.email ?? ""), String(body.password ?? ""));
  if (typeof result === "string") return Response.json({ error: result }, { status: 400 });
  const token = await createSession(result.id);
  return Response.json(
    { user: publicAccount(result) },
    { status: 201, headers: { "set-cookie": sessionCookie(token, request), "cache-control": "private, no-store" } },
  );
}
