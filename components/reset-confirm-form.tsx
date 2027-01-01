"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { csrfHeaders } from "@/lib/client-csrf";

export function ResetConfirmForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/auth/reset/confirm", {
      method: "POST",
      headers: await csrfHeaders({ "content-type": "application/json" }),
      body: JSON.stringify({ token, password }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setMessage(body?.error ?? "Ce lien n’est plus valable.");
      return;
    }
    setDone(true);
    setMessage("Le mot de passe a été changé. Vous pouvez vous connecter.");
  }

  if (!token) {
    return <p className="text-ink/70">Ce lien est incomplet. Demandez-en un nouveau.</p>;
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="max-w-md border-t border-ink/15 pt-5">
      <label className="block text-sm">
        <span className="mb-1 block text-ink/60">Nouveau mot de passe</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={10}
          className="field"
        />
      </label>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
      {done ? (
        <Link href="/connexion" className="mt-5 inline-block text-sm underline decoration-gold underline-offset-4">
          Se connecter
        </Link>
      ) : (
        <button type="submit" className="btn mt-5">
          Enregistrer le mot de passe
        </button>
      )}
    </form>
  );
}
