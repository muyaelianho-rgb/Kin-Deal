"use client";

import { useState, type FormEvent } from "react";
import { csrfHeaders } from "@/lib/client-csrf";

export function ResetRequestForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [localPath, setLocalPath] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/auth/reset/request", {
      method: "POST",
      headers: await csrfHeaders({ "content-type": "application/json" }),
      body: JSON.stringify({ email }),
    });
    const body = (await response.json().catch(() => null)) as {
      error?: string;
      resetPath?: string;
      mailReady?: boolean;
    } | null;
    if (!response.ok) {
      setMessage(body?.error ?? "La demande a été refusée.");
      setLocalPath("");
      return;
    }
    setMessage(
      body?.mailReady === false
        ? "L’envoi du lien n’est pas encore disponible. Réessayez plus tard."
        : "Si un compte existe, un lien valable 30 minutes a été envoyé.",
    );
    setLocalPath(body?.resetPath ?? "");
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="max-w-md border-t border-ink/15 pt-5">
      <label className="block text-sm">
        <span className="mb-1 block text-ink/60">E-mail du compte</span>
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="field" />
      </label>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
      {localPath ? (
        <p className="mt-3 text-sm">
          <a href={localPath} className="underline decoration-gold underline-offset-4">
            Ouvrir le lien de réinitialisation
          </a>
        </p>
      ) : null}
      <button type="submit" className="btn mt-5">
        Préparer le lien
      </button>
    </form>
  );
}
