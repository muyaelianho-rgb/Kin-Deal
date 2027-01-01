"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { postJson } from "@/lib/client-api";
import type { Property } from "@/lib/types";

type Account = {
  user: { name: string } | null;
  savedIds: string[];
  tourIds: string[];
  leaseId: string | null;
};

export function PropertyActions({ property }: { property: Property }) {
  const [account, setAccount] = useState<Account | null>(null);

  useEffect(() => {
    fetch("/api/account", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((body: Account) => setAccount(body))
      .catch(() => setAccount({ user: null, savedIds: [], tourIds: [], leaseId: null }));
  }, []);

  if (!account) return <p className="mt-8 text-sm text-ink/55">Chargement du compte…</p>;
  if (!account.user) {
    return (
      <p className="mt-8 text-sm text-ink/70">
        <Link href="/connexion" className="underline decoration-gold underline-offset-4">Connectez-vous</Link>
        {" "}pour garder ce bien, enregistrer la visite ou suivre le bail.
      </p>
    );
  }

  const saved = account.savedIds.includes(property.id);
  const tour = account.tourIds.includes(property.id);
  const lease = account.leaseId === property.id;

  async function update(kind: "saved" | "tour" | "lease", active: boolean) {
    const response = await postJson("/api/saved", { propertyId: property.id, kind, active });
    if (!response.ok) return;
    const next = await fetch("/api/account", { credentials: "same-origin" }).then((item) => item.json() as Promise<Account>);
    setAccount(next);
  }

  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <button type="button" onClick={() => update("tour", !tour)} className="bg-ink px-4 py-2 text-sm text-ivory">
        {tour ? "Visite enregistrée" : "Enregistrer la visite"}
      </button>
      <button type="button" onClick={() => update("saved", !saved)} className="border border-line px-4 py-2 text-sm">
        {saved ? "Bien gardé" : "Garder ce bien"}
      </button>
      {property.deal === "location" ? (
        <button type="button" onClick={() => update("lease", !lease)} className="border border-line px-4 py-2 text-sm">
          {lease ? "Bail suivi" : "Suivre ce bail"}
        </button>
      ) : null}
    </div>
  );
}
