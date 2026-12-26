"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { formatDate, formatMoney, nextDueDate } from "@/lib/format";
import { findListing, getPublishedListings, getPublishedServerSnapshot, subscribeListings } from "@/lib/listings";
import { commitState, getServerSnapshot, getSnapshot, subscribe } from "@/lib/store";
import type { MaintenanceRequest } from "@/lib/types";

const DEMO_ID = "villa-palmiers";
const DUE_DAY = 5;

export function GestionBoard() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useSyncExternalStore(subscribeListings, getPublishedListings, getPublishedServerSnapshot);
  const [message, setMessage] = useState("");
  const followed = state.leaseId ? findListing(state.leaseId) : undefined;
  const rental = followed?.deal === "location" ? followed : undefined;
  const lease = rental ?? findListing(DEMO_ID);
  const usingDemo = !rental;

  if (!lease) return null;

  const due = nextDueDate(DUE_DAY);
  const propertyRequests = state.requests.filter((request) => request.propertyId === lease.id);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || !lease) return;
    const request: MaintenanceRequest = {
      id: crypto.randomUUID(),
      propertyId: lease.id,
      message: text,
      createdAt: new Date().toISOString(),
    };
    commitState({ ...state, requests: [request, ...state.requests] });
    setMessage("");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-3xl border border-line bg-paper p-6">
        {usingDemo ? (
          <p className="mb-4 rounded-2xl bg-gold/20 px-4 py-3 text-sm">
            Exemple de bail, enregistré sur cet appareil. Ouvrez une location et choisissez « Suivre ce bail » pour le
            remplacer.
          </p>
        ) : (
          <p className="mb-4 text-sm text-ink/60">Bail suivi sur cet appareil.</p>
        )}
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
        <form onSubmit={submit} className="mt-4">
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
            <AnimatePresence initial={false}>
              {propertyRequests.map((request) => (
                <motion.li
                  key={request.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl border border-line px-4 py-3 text-sm"
                >
                  <p>{request.message}</p>
                  <p className="mt-1 text-ink/50">{formatDate(request.createdAt)}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          )}
        </ul>
      </section>
    </div>
  );
}
