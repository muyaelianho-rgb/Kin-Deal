"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { formatDate, formatMoney, nextDueDate } from "@/lib/format";
import { postJson } from "@/lib/client-api";
import { getProperty } from "@/lib/properties";
import type { MaintenanceRequest } from "@/lib/types";

const DUE_DAY = 5;

type Account = {
  user: { name: string } | null;
  leaseId: string | null;
  requests: MaintenanceRequest[];
};

export function GestionBoard() {
  const [account, setAccount] = useState<Account | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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
        if (!cancelled) setAccount({ user: null, leaseId: null, requests: [] });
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
        {" "}pour suivre un bail.
      </p>
    );
  }

  const lease = account.leaseId ? getProperty(account.leaseId) : undefined;
  if (!lease || lease.deal !== "location") {
    return <p className="text-ink/70">Ouvrez une location et choisissez « Suivre ce bail ».</p>;
  }

  const due = nextDueDate(DUE_DAY);
  const propertyRequests = account.requests.filter((request) => request.propertyId === lease.id);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lease) return;
    const response = await postJson("/api/requests", {
      propertyId: lease.id,
      message,
      price: lease.price,
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      setError(body.error ?? "La demande n’a pas été enregistrée.");
      return;
    }
    setMessage("");
    setError("");
    await reload();
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="border-t border-line pt-6">
        <p className="text-sm text-ink/55">{lease.neighborhood}</p>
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
      <section className="border-t border-line pt-6">
        <h2 className="font-serif text-3xl">Demande au bailleur</h2>
        <form onSubmit={submit} className="mt-4">
          <label className="block text-sm">
            <span className="sr-only">Message</span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              minLength={3}
              maxLength={500}
              rows={4}
              placeholder="Fuite, accès, état des lieux…"
              className="w-full border border-line bg-transparent px-3 py-2 outline-none focus:border-ink"
            />
          </label>
          {error ? <p className="mt-2 text-sm text-red-800">{error}</p> : null}
          <button type="submit" className="mt-3 bg-ink px-4 py-2 text-sm text-ivory">
            Envoyer
          </button>
        </form>
        <ul className="mt-6 space-y-3">
          {propertyRequests.length === 0 ? (
            <li className="text-sm text-ink/60">Aucune demande pour ce bail.</li>
          ) : (
            propertyRequests.map((request) => (
              <li key={request.id} className="border-b border-line py-3 text-sm">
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
