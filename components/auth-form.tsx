"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setError(body?.error ?? "La connexion a été refusée.");
      return;
    }
    router.push("/compte");
    router.refresh();
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="max-w-md rounded-3xl border border-line bg-paper p-6">
      {mode === "register" ? (
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Nom</span>
          <input value={name} onChange={(event) => setName(event.target.value)} required className="w-full rounded-xl border border-line bg-ivory px-3 py-2" />
        </label>
      ) : null}
      <label className={`block text-sm ${mode === "register" ? "mt-4" : ""}`}>
        <span className="mb-1 block text-ink/60">E-mail</span>
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="w-full rounded-xl border border-line bg-ivory px-3 py-2" />
      </label>
      <label className="mt-4 block text-sm">
        <span className="mb-1 block text-ink/60">Mot de passe</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={mode === "register" ? 10 : 1}
          className="w-full rounded-xl border border-line bg-ivory px-3 py-2"
        />
      </label>
      {error ? <p className="mt-3 text-sm">{error}</p> : null}
      <button type="submit" className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm text-ivory">
        {mode === "login" ? "Se connecter" : "Créer le compte"}
      </button>
      <p className="mt-4 text-sm text-ink/70">
        {mode === "login" ? (
          <Link href="/inscription" className="underline decoration-gold underline-offset-4">
            Créer un compte
          </Link>
        ) : (
          <Link href="/connexion" className="underline decoration-gold underline-offset-4">
            J’ai déjà un compte
          </Link>
        )}
      </p>
    </form>
  );
}
