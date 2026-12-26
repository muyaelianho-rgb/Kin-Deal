"use client";

import { useSyncExternalStore } from "react";
import { commitState, getServerSnapshot, getSnapshot, subscribe } from "@/lib/store";
import type { Property } from "@/lib/types";

export function PropertyActions({ property }: { property: Property }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const saved = state.savedIds.includes(property.id);
  const tour = state.tourIds.includes(property.id);
  const lease = state.leaseId === property.id;

  function toggleSaved() {
    const savedIds = saved ? state.savedIds.filter((id) => id !== property.id) : [...state.savedIds, property.id];
    commitState({ ...state, savedIds });
  }

  function toggleTour() {
    const tourIds = tour ? state.tourIds.filter((id) => id !== property.id) : [...state.tourIds, property.id];
    commitState({ ...state, tourIds });
  }

  function followLease() {
    commitState({ ...state, leaseId: lease ? null : property.id });
  }

  return (
    <div className="mt-8 flex flex-wrap gap-2">
      <button type="button" onClick={toggleTour} className="rounded-full bg-ink px-4 py-2 text-sm text-ivory">
        {tour ? "Visite enregistrée" : "Enregistrer la visite"}
      </button>
      <button type="button" onClick={toggleSaved} className="rounded-full border border-line px-4 py-2 text-sm">
        {saved ? "Bien gardé" : "Garder ce bien"}
      </button>
      {property.deal === "location" ? (
        <button type="button" onClick={followLease} className="rounded-full border border-line px-4 py-2 text-sm">
          {lease ? "Bail suivi" : "Suivre ce bail"}
        </button>
      ) : null}
    </div>
  );
}
