import { notFound, redirect } from "next/navigation";
import { recentEvents } from "@/lib/security/audit";
import { currentUser } from "@/lib/security/session";

export const metadata = { title: "Kin Deal" };

export default async function AdminPage() {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  if (user.role !== "admin") notFound();
  const events = await recentEvents();

  return (
    <div>
      <p className="text-sm text-ink/55">Administration</p>
      <h1 className="mt-3 font-serif text-5xl">Activité suspecte</h1>
      <p className="mt-3 max-w-xl text-ink/70">Connexions refusées, limites atteintes et accès admin bloqués.</p>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {events.length === 0 ? <li className="py-4 text-sm text-ink/60">Aucun événement pour l’instant.</li> : null}
        {events.map((event) => (
          <li key={event.id} className="py-4 text-sm">
            <p>{event.kind}</p>
            <p className="mt-1 text-ink/60">{event.detail}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
