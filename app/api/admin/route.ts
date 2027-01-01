import { clientIp, readAccount } from "@/lib/auth";
import { recordEvent } from "@/lib/audit";
import { sql } from "@/lib/db";

export async function GET(request: Request) {
  const account = await readAccount(request);
  if (!account) {
    await recordEvent("admin", "Administration demandée sans session.", clientIp(request));
    return Response.json({ error: "Connectez-vous." }, { status: 401, headers: { "cache-control": "private, no-store" } });
  }
  if (account.role !== "admin") {
    await recordEvent("admin", "Administration refusée à un compte ordinaire.", clientIp(request));
    return Response.json({ error: "Accès réservé." }, { status: 403, headers: { "cache-control": "private, no-store" } });
  }
  const users = await sql<{ id: string; email: string; name: string; role: string; created_at: string | Date }>(
    "select id, email, name, role, created_at from users order by created_at desc",
  );
  const listings = await sql<{ id: string; title: string; owner_id: string; price: number }>(
    "select id, title, owner_id, price from listings order by created_at desc",
  );
  const events = await sql<{ kind: string; detail: string; ip: string | null; created_at: string | Date }>(
    "select kind, detail, ip, created_at from security_events order by created_at desc limit 40",
  );
  return Response.json(
    {
      users: users.map((user) => ({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: new Date(user.created_at).toISOString(),
      })),
      listings,
      events: events.map((event) => ({
        kind: event.kind,
        detail: event.detail,
        ip: event.ip,
        createdAt: new Date(event.created_at).toISOString(),
      })),
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
