"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { formatDate, formatMoney, nextDueDate } from "@/lib/format";
import { findListing, getPublishedListings, getPublishedServerSnapshot, subscribeListings } from "@/lib/listings";
import type { MaintenanceRequest } from "@/lib/types";

const DUE_DAY = 5;

type Space = {
  leaseId: string | null;
  requests: MaintenanceRequest[];
};

export function GestionBoard() {
  useSyncExternalStore(subscribeListings, getPublishedListings, getPublishedServerSnapshot);
  const [space, setSpace] = useState<Space | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");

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

  if (signedIn === false) {
    return (
      <p className="text-ink/70">
        <Link href="/connexion" className="underline decoration-gold underline-offset-4">
          Connectez-vous
        </Link>{" "}
        pour voir votre bail et vos demandes.
      </p>
    );
  }
  if (!space) return <p className="text-ink/70">Chargement de votre espace…</p>;

  const lease = space.leaseId ? findListing(space.leaseId) : undefined;
  if (!lease || lease.deal !== "location") {
    return <p className="text-ink/70">Ouvrez une location et choisissez « Suivre ce bail ».</p>;
  }

  const due = nextDueDate(DUE_DAY);
  const propertyRequests = space.requests.filter((request) => request.propertyId === lease.id);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || !lease) return;
    const response = await fetch("/api/me/space", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ propertyId: lease.id, message: text }),
    });
    if (!response.ok) return;
    setSpace((await response.json()) as Space);
    setMessage("");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-3xl border border-line bg-paper p-6">
        <p className="mb-4 text-sm text-ink/60">Bail suivi sur votre compte.</p>
        <p className="text-xs uppercase tracking-[0.18em] text-gold">
          {lease.quartier}, {lease.commune}
        </p>
        <h2 className="mt-2 font-serif text-4xl">
          <Link href={`/annonces/${lease.id}`}>{lease.title}</Link>
        </h2>
        <p className="mt-2 text-ink/70">{lease.address}, Kinshasa</p>
        <dl className="mt-8 grid gap-6 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-ink/50">Loyer</dt>
            <dd className="mt-1 text-lg">{formatMoney(lease.price, "location")}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/50">Prochaine échéance</dt>
            <dd className="mt-1 text-lg">{formatDate(due.toISOString())}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/50">Jour du prélèvement</dt>
            <dd className="mt-1 text-lg">Le {DUE_DAY}</dd>
          </div>
        </dl>
      </section>
      <section className="rounded-3xl border border-line bg-paper p-6">
        <h2 className="font-serif text-3xl">Demande au bailleur</h2>
        <form onSubmit={(event) => void submit(event)} className="mt-4">
          <label className="block text-sm">
            <span className="sr-only">Message</span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              rows={4}
              placeholder="Fuite, accès, état des lieux…"
              className="w-full rounded-2xl border border-line bg-ivory px-3 py-2 outline-none focus:border-ink"
            />
          </label>
          <button type="submit" className="mt-3 rounded-full bg-ink px-4 py-2 text-sm text-ivory">
            Envoyer
          </button>
        </form>
        <ul className="mt-6 space-y-3">
          {propertyRequests.length === 0 ? (
            <li className="text-sm text-ink/60">Aucune demande pour ce bail.</li>
          ) : (
            propertyRequests.map((request) => (
              <li key={request.id} className="rounded-2xl border border-line px-4 py-3 text-sm">
                <p>{request.message}</p>
                <p className="mt-1 text-ink/50">{formatDate(request.createdAt)}</p>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
