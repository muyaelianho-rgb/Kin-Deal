"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { csrfHeaders } from "@/lib/client-csrf";

type User = { email: string; name: string; role: string };

export function AccountPanel() {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    void fetch("/api/auth/me", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) {
        setUser(null);
        return;
      }
      const body = (await response.json()) as { user?: User };
      setUser(body.user ?? null);
    });
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", headers: await csrfHeaders() });
    setUser(null);
  }

  if (user === undefined) return <p className="text-ink/70">Chargement…</p>;
  if (!user) {
    return (
      <p className="text-ink/70">
        <Link href="/connexion" className="underline decoration-gold underline-offset-4">
          Connectez-vous
        </Link>
        <span className="mx-2 text-ink/30">·</span>
        <Link href="/inscription" className="underline decoration-gold underline-offset-4">
          Créer un compte
        </Link>
      </p>
    );
  }

  return (
    <div className="max-w-xl border-t border-ink/15 pt-5">
      <p className="font-serif text-3xl">{user.name}</p>
      <p className="mt-2 text-sm text-ink/70">{user.email}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link href="/visites" className="border border-line bg-paper px-4 py-3 text-sm hover:border-ink">
          Vos visites
        </Link>
        <Link href="/gestion" className="border border-line bg-paper px-4 py-3 text-sm hover:border-ink">
          Votre bail
        </Link>
        <Link href="/publier" className="border border-line bg-paper px-4 py-3 text-sm hover:border-ink">
          Vos annonces
        </Link>
      </div>
      {user.role === "admin" ? (
        <Link href="/admin" className="mt-4 inline-block text-sm underline decoration-gold underline-offset-4">
          Administration
        </Link>
      ) : null}
      <button type="button" onClick={() => void logout()} className="btn-quiet mt-5">
        Se déconnecter
      </button>
    </div>
  );
}
