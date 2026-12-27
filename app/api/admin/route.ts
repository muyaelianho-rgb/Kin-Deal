import { readAccount } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function GET(request: Request) {
  const account = await readAccount(request);
  if (!account) return Response.json({ error: "Connectez-vous." }, { status: 401, headers: { "cache-control": "private, no-store" } });
  if (account.role !== "admin") return Response.json({ error: "Accès réservé." }, { status: 403, headers: { "cache-control": "private, no-store" } });
  const users = await sql<{ id: string; email: string; name: string; role: string; created_at: string | Date }>(
    "select id, email, name, role, created_at from users order by created_at desc",
  );
  const listings = await sql<{ id: string; title: string; owner_id: string; price: number }>(
    "select id, title, owner_id, price from listings order by created_at desc",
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
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
