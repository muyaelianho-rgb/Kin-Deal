import { cookies } from "next/headers";
import Link from "next/link";
import { readAccount } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isVisitPlace } from "@/lib/format";
import type { PropertyCategory } from "@/lib/types";

export const metadata = { title: "Administration" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const jar = await cookies();
  const token = jar.get("kin_session")?.value;
  const request = new Request("http://kin-deal.local/admin", {
    headers: token ? { cookie: `kin_session=${token}` } : {},
  });
  const account = await readAccount(request);

  if (!account || account.role !== "admin") {
    return (
      <div>
        <h1 className="font-serif text-5xl">Page verrouillée</h1>
        <p className="mt-3 max-w-xl text-ink/70">L’administration est réservée au compte administrateur.</p>
        {account ? null : (
          <Link href="/connexion" className="mt-6 inline-block text-sm underline decoration-gold underline-offset-4">
            Se connecter
          </Link>
        )}
      </div>
    );
  }

  const users = await sql<{ email: string; name: string; role: string }>(
    "select email, name, role from users order by created_at desc",
  );
  const listings = await sql<{ title: string; price: number; category: PropertyCategory }>(
    "select title, price, category from listings order by created_at desc",
  );
  const events = await sql<{ kind: string; detail: string; created_at: string | Date }>(
    "select kind, detail, created_at from security_events order by created_at desc limit 20",
  );

  return (
    <div>
      <p className="text-sm text-ink/55">Administration</p>
      <h1 className="mt-3 font-serif text-5xl">Comptes et annonces</h1>
      <section className="mt-8">
        <h2 className="font-serif text-3xl">Comptes</h2>
        <ul className="mt-4 space-y-2">
          {users.map((user) => (
            <li key={user.email} className="border-b border-line py-3 text-sm">
              {user.name} · {user.email} · {user.role === "admin" ? "administrateur" : "propriétaire"}
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-8">
        <h2 className="font-serif text-3xl">Annonces publiées</h2>
        {listings.length === 0 ? (
          <p className="mt-4 text-ink/70">Aucune annonce publiée.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {listings.map((listing) => (
              <li key={listing.title} className="border-b border-line py-3 text-sm">
                {listing.title} · {isVisitPlace(listing.category) ? "Visite" : `${listing.price} USD`}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-8">
        <h2 className="font-serif text-3xl">Activité surveillée</h2>
        {events.length === 0 ? (
          <p className="mt-4 text-ink/70">Aucune activité suspecte pour le moment.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {events.map((event) => (
              <li key={`${event.kind}-${String(event.created_at)}-${event.detail}`} className="border-b border-line py-3 text-sm">
                {event.kind} · {event.detail}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
