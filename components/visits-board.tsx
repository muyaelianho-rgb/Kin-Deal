"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { findListing, getPublishedListings, getPublishedServerSnapshot, subscribeListings } from "@/lib/listings";
import { csrfHeaders } from "@/lib/client-csrf";
import type { Property } from "@/lib/types";

type Space = {
  savedIds: string[];
  tourIds: string[];
  leaseId: string | null;
};

function listed(ids: string[]): Property[] {
  return ids.map(findListing).filter((property): property is Property => Boolean(property));
}

export function VisitsBoard() {
  useSyncExternalStore(subscribeListings, getPublishedListings, getPublishedServerSnapshot);
  const [space, setSpace] = useState<Space | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    void fetch("/api/me/space", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) {
        setSignedIn(false);
        return;
      }
      setSignedIn(true);
      setSpace((await response.json()) as Space);
    });
  }, []);

  async function removeTour(id: string) {
    if (!space) return;
    const response = await fetch("/api/me/space", {
      method: "PUT",
      headers: await csrfHeaders({ "content-type": "application/json" }),
      body: JSON.stringify({ ...space, tourIds: space.tourIds.filter((tourId) => tourId !== id) }),
    });
    if (response.ok) setSpace((await response.json()) as Space);
  }

  if (signedIn === false) {
    return (
      <p className="text-ink/70">
        <Link href="/connexion" className="underline decoration-gold underline-offset-4">
          Connectez-vous
        </Link>{" "}
        pour voir vos visites et vos biens gardés.
      </p>
    );
  }
  if (!space) return <p className="text-ink/70">Chargement de votre espace…</p>;

  const tours = listed(space.tourIds);
  const saved = listed(space.savedIds);

  return (
    <div className="space-y-14">
      <section>
        <h2 className="font-serif text-3xl">Visites enregistrées</h2>
        {tours.length === 0 ? (
          <p className="mt-4 max-w-xl text-ink/70">Aucune visite pour l’instant. Ouvrez une annonce et enregistrez la visite virtuelle.</p>
        ) : (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {tours.map((property) => (
              <li key={property.id} className="flex items-center justify-between gap-4 py-4">
                <Link href={`/annonces/${property.id}`} className="font-serif text-2xl">
                  {property.title}
                </Link>
                <button type="button" onClick={() => void removeTour(property.id)} className="text-sm text-ink/60">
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
          <p className="mt-4 text-ink/70">Aucun bien gardé.</p>
        ) : (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {saved.map((property) => (
              <li key={property.id} className="py-4">
                <Link href={`/annonces/${property.id}`} className="font-serif text-2xl">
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
