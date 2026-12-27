"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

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
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  if (user === undefined) return <p className="text-ink/70">Chargement…</p>;
  if (!user) {
    return (
      <p className="text-ink/70">
        <Link href="/connexion" className="underline decoration-gold underline-offset-4">
          Connectez-vous
        </Link>
      </p>
    );
  }

  return (
    <div className="max-w-md rounded-3xl border border-line bg-paper p-6">
      <p className="font-serif text-3xl">{user.name}</p>
      <p className="mt-2 text-sm text-ink/70">{user.email}</p>
      {user.role === "admin" ? (
        <Link href="/admin" className="mt-4 inline-block text-sm underline decoration-gold underline-offset-4">
          Administration
        </Link>
      ) : null}
      <button type="button" onClick={() => void logout()} className="mt-5 block rounded-full border border-line px-4 py-2 text-sm">
        Se déconnecter
      </button>
    </div>
  );
}
