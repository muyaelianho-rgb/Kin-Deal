"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { findListing, getPublishedListings, getPublishedServerSnapshot, subscribeListings } from "@/lib/listings";
import { commitState, getServerSnapshot, getSnapshot, subscribe } from "@/lib/store";
import type { Property } from "@/lib/types";

function listed(ids: string[]): Property[] {
  return ids.map(findListing).filter((property): property is Property => Boolean(property));
}

export function VisitsBoard() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useSyncExternalStore(subscribeListings, getPublishedListings, getPublishedServerSnapshot);
  const tours = listed(state.tourIds);
  const saved = listed(state.savedIds);

  function removeTour(id: string) {
    commitState({ ...state, tourIds: state.tourIds.filter((tourId) => tourId !== id) });
  }

  return (
    <div className="space-y-14">
      <section>
        <h2 className="font-serif text-3xl">Visites enregistrées</h2>
        {tours.length === 0 ? (
          <p className="mt-4 max-w-xl text-ink/70">
            Aucune visite pour l’instant. Ouvrez une annonce et enregistrez la visite virtuelle : elle reste sur cet
            appareil.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            <AnimatePresence initial={false}>
              {tours.map((property) => (
                <motion.li
                  key={property.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-wrap items-center justify-between gap-3 overflow-hidden py-4"
                >
                  <div>
                    <Link href={`/annonces/${property.id}`} className="font-serif text-2xl">
                      {property.title}
                    </Link>
                    <p className="text-sm text-ink/60">
                      {property.quartier}, {property.commune} · {property.rooms.length} pièces
                    </p>
                  </div>
                  <button type="button" onClick={() => removeTour(property.id)} className="text-sm text-ink/60">
                    Retirer
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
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
