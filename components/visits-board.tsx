"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { postJson } from "@/lib/client-api";
import { getProperty } from "@/lib/properties";
import type { Property } from "@/lib/types";

type Account = {
  user: { name: string } | null;
  savedIds: string[];
  tourIds: string[];
};

function listed(ids: string[]): Property[] {
  return ids.map(getProperty).filter((property): property is Property => Boolean(property));
}

export function VisitsBoard() {
  const [account, setAccount] = useState<Account | null>(null);

  async function reload() {
    const body = (await fetch("/api/account", { credentials: "same-origin" }).then((response) => response.json())) as Account;
    setAccount(body);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/account", { credentials: "same-origin" })
      .then((response) => response.json() as Promise<Account>)
      .then((body) => {
        if (!cancelled) setAccount(body);
      })
      .catch(() => {
        if (!cancelled) setAccount({ user: null, savedIds: [], tourIds: [] });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!account) return <p className="text-sm text-ink/55">Chargement…</p>;
  if (!account.user) {
    return (
      <p className="text-ink/70">
        <Link href="/connexion" className="underline decoration-gold underline-offset-4">Connectez-vous</Link>
        {" "}pour retrouver vos visites.
      </p>
    );
  }

  const tours = listed(account.tourIds);
  const saved = listed(account.savedIds);

  async function removeTour(id: string) {
    await postJson("/api/saved", { propertyId: id, kind: "tour", active: false });
    await reload();
  }

  return (
    <div className="space-y-14">
      <section>
        <h2 className="font-serif text-3xl">Visites enregistrées</h2>
        {tours.length === 0 ? (
          <p className="mt-4 max-w-xl text-ink/70">Aucune visite pour l’instant. Ouvrez une annonce et enregistrez la visite.</p>
        ) : (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {tours.map((property) => (
              <li key={property.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <Link href={`/annonces/${property.id}`} className="font-serif text-2xl">
                    {property.title}
                  </Link>
                  <p className="text-sm text-ink/60">
                    {property.neighborhood} · {property.rooms.length} pièces
                  </p>
                </div>
                <button type="button" onClick={() => removeTour(property.id)} className="text-sm text-ink/60">
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="font-serif text-3xl">Biens gardés</h2>
        {saved.length === 0 ? (
          <p className="mt-4 text-ink/70">Les biens que vous gardez apparaissent ici.</p>
        ) : (
          <ul className="mt-6 space-y-3">
            {saved.map((property) => (
              <li key={property.id}>
                <Link href={`/annonces/${property.id}`} className="text-lg underline decoration-gold underline-offset-4">
                  {property.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
