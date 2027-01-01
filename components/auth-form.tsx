"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { postJson } from "@/lib/client-api";

export function AuthForm({ mode }: { mode: "login" | "register" | "reset" | "confirm" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setNotice("");
    const data = new FormData(event.currentTarget);
    const payload =
      mode === "register"
        ? { name: data.get("name"), email: data.get("email"), password: data.get("password") }
        : mode === "login"
          ? { email: data.get("email"), password: data.get("password") }
          : mode === "reset"
            ? { email: data.get("email") }
            : { token: new URLSearchParams(window.location.search).get("token"), password: data.get("password") };
    const url =
      mode === "register"
        ? "/api/auth/register"
        : mode === "login"
          ? "/api/auth/login"
          : mode === "reset"
            ? "/api/auth/reset/request"
            : "/api/auth/reset/confirm";
    const response = await postJson(url, payload);
    const body = (await response.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
      resetPath?: string;
      errors?: Record<string, string>;
    };
    setPending(false);
    if (!response.ok) {
      setError(body.error ?? Object.values(body.errors ?? {})[0] ?? "Le formulaire n’a pas été accepté.");
      return;
    }
    if (mode === "reset") {
      setNotice(body.resetPath ? `Lien local : ${body.resetPath}` : (body.message ?? "Demande enregistrée."));
      return;
    }
    if (mode === "confirm") {
      router.push("/connexion");
      return;
    }
    router.push("/compte");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mt-8 max-w-md space-y-4">
      {mode === "register" ? (
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Nom</span>
          <input name="name" required minLength={2} maxLength={80} className="w-full border-b border-ink/55 bg-transparent py-2 outline-none focus:border-ink" />
        </label>
      ) : null}
      {mode !== "confirm" ? (
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">E-mail</span>
          <input name="email" type="email" required className="w-full border-b border-ink/55 bg-transparent py-2 outline-none focus:border-ink" />
        </label>
      ) : null}
      {mode !== "reset" ? (
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Mot de passe</span>
          <input name="password" type="password" required minLength={mode === "login" ? 1 : 10} maxLength={128} className="w-full border-b border-ink/55 bg-transparent py-2 outline-none focus:border-ink" />
        </label>
      ) : null}
      {error ? <p className="text-sm text-red-800">{error}</p> : null}
      {notice ? <p className="text-sm text-ink/70">{notice}</p> : null}
      <button type="submit" disabled={pending} className="bg-ink px-5 py-2.5 text-sm text-ivory disabled:opacity-50">
        {mode === "register" ? "Créer le compte" : mode === "login" ? "Se connecter" : mode === "reset" ? "Envoyer le lien" : "Changer le mot de passe"}
      </button>
      {mode === "login" ? (
        <p className="text-sm text-ink/60">
          <Link href="/mot-de-passe" className="underline decoration-gold underline-offset-4">Mot de passe oublié</Link>
          <span className="mx-2">·</span>
          <Link href="/inscription" className="underline decoration-gold underline-offset-4">Créer un compte</Link>
        </p>
      ) : null}
    </form>
  );
}
