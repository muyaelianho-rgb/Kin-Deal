"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isVisitPlace } from "@/lib/format";
import type { Property } from "@/lib/types";

type Space = {
  savedIds: string[];
  tourIds: string[];
  leaseId: string | null;
};

export function PropertyActions({ property }: { property: Property }) {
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

  async function save(next: Space) {
    const response = await fetch("/api/me/space", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(next),
    });
    if (response.ok) setSpace((await response.json()) as Space);
  }

  const visit = isVisitPlace(property.category);

  if (signedIn === false) {
    return (
      <p className="mt-8 text-sm text-ink/70">
        <Link href="/connexion" className="underline decoration-gold underline-offset-4">
          Connectez-vous
        </Link>{" "}
        {visit
          ? "pour enregistrer cette visite. Elle reste liée à votre compte."
          : "pour garder ce bien, la visite ou le bail. Ces notes restent liées à votre compte."}
      </p>
    );
  }

  if (!space) return null;

  const saved = space.savedIds.includes(property.id);
  const tour = space.tourIds.includes(property.id);
  const lease = space.leaseId === property.id;

  return (
    <div className="mt-8 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() =>
          void save({
            ...space,
            tourIds: tour ? space.tourIds.filter((id) => id !== property.id) : [...space.tourIds, property.id],
          })
        }
        className="rounded-full bg-ink px-4 py-2 text-sm text-ivory"
      >
        {tour ? "Visite enregistrée" : "Enregistrer la visite"}
      </button>
      {visit ? null : (
        <button
          type="button"
          onClick={() =>
            void save({
              ...space,
              savedIds: saved ? space.savedIds.filter((id) => id !== property.id) : [...space.savedIds, property.id],
            })
          }
          className="rounded-full border border-line px-4 py-2 text-sm"
        >
          {saved ? "Bien gardé" : "Garder ce bien"}
        </button>
      )}
      {!visit && property.deal === "location" ? (
        <button
          type="button"
          onClick={() => void save({ ...space, leaseId: lease ? null : property.id })}
          className="rounded-full border border-line px-4 py-2 text-sm"
        >
          {lease ? "Bail suivi" : "Suivre ce bail"}
        </button>
      ) : null}
    </div>
  );
}
