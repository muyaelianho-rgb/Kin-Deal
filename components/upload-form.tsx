"use client";

import { useRef, useState, type FormEvent } from "react";
import { csrfToken } from "@/lib/client-api";

export function UploadForm() {
  const input = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const token = await csrfToken();
    const response = await fetch("/api/uploads", {
      method: "POST",
      credentials: "same-origin",
      headers: { "x-csrf-token": token },
      body: data,
    });
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    setMessage(response.ok ? "Image enregistrée." : (body.error ?? "Envoi refusé."));
    if (response.ok) form.reset();
  }

  return (
    <form onSubmit={submit} className="mt-10 max-w-md">
      <label className="block text-sm">
        <span className="mb-2 block text-ink/60">Joindre une photo, JPEG, PNG ou WebP, 2 Mo au plus</span>
        <input
          ref={input}
          name="file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="sr-only"
          onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
        />
        <button type="button" className="border border-ink/40 bg-paper px-4 py-2 text-sm" onClick={() => input.current?.click()}>
          Choisir une photo
        </button>
        <span className="mt-2 block text-sm text-ink/60">{fileName || "Aucune photo choisie"}</span>
      </label>
      <button type="submit" className="mt-4 bg-ink px-4 py-2 text-sm text-ivory">Envoyer</button>
      {message ? <p className="mt-3 text-sm text-ink/70">{message}</p> : null}
    </form>
  );
}
