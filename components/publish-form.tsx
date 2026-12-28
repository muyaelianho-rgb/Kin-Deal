"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { communes, districts, quartiersFor } from "@/lib/kinshasa";
import { categoryLabel, isVisitPlace, showsRooms } from "@/lib/format";
import { forgetListing, rememberListing } from "@/lib/listings";
import { categories } from "@/lib/properties";
import type { DealType, Property, PropertyCategory } from "@/lib/types";

const photos = [
  { src: "/photos/villa.jpg", label: "Villa" },
  { src: "/photos/apartment.jpg", label: "Immeuble" },
  { src: "/photos/garden.jpg", label: "Jardin" },
  { src: "/photos/living.jpg", label: "Séjour" },
  { src: "/photos/suite.jpg", label: "Chambre" },
];

export function PublishForm() {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [mine, setMine] = useState<Property[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PropertyCategory>("appartement");
  const [deal, setDeal] = useState<DealType>("location");
  const [price, setPrice] = useState("");
  const [commune, setCommune] = useState("Gombe");
  const [quartier, setQuartier] = useState("Golf");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [beds, setBeds] = useState("2");
  const [baths, setBaths] = useState("1");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState("/photos/apartment.jpg");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState("");
  const quartiers = useMemo(() => quartiersFor(commune), [commune]);
  const visit = isVisitPlace(category);

  useEffect(() => {
    void fetch("/api/auth/me", { cache: "no-store" }).then(async (response) => {
      setSignedIn(response.ok);
      setReady(true);
      if (!response.ok) return;
      const own = await fetch("/api/me/listings", { cache: "no-store" });
      if (!own.ok) return;
      const mineBody = (await own.json()) as { listings?: Property[] };
      setMine(mineBody.listings ?? []);
    });
  }, []);

  function changeCommune(next: string) {
    setCommune(next);
    setQuartier(quartiersFor(next)[0] ?? "");
  }

  function changeCategory(next: PropertyCategory) {
    setCategory(next);
    if (!file) {
      setPhoto(
        next === "appartement" || next === "studio" || next === "hotel"
          ? "/photos/apartment.jpg"
          : next === "villa"
            ? "/photos/villa.jpg"
            : next === "bureau"
              ? "/photos/living.jpg"
              : next === "restaurant"
                ? "/photos/kitchen.jpg"
                : "/photos/garden.jpg",
      );
    }
  }

  function onPhoto(next: File | undefined) {
    if (!next) return;
    setFile(next);
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData();
    data.set("title", title);
    data.set("deal", visit ? "visite" : deal);
    data.set("category", category);
    data.set("price", visit ? "0" : price);
    data.set("commune", commune);
    data.set("quartier", quartier);
    data.set("address", address);
    data.set("area", visit ? "0" : area);
    data.set("beds", visit || !showsRooms(category) ? "0" : beds);
    data.set("baths", visit || category === "terrain" ? "0" : baths);
    data.set("description", description);
    if (file) data.set("photo", file);
    else data.set("catalogPhoto", photo);
    const response = await fetch("/api/listings", { method: "POST", body: data });
    const body = (await response.json().catch(() => null)) as { error?: string; listing?: Property } | null;
    if (!response.ok || !body?.listing) {
      setError(body?.error ?? "La publication a été refusée.");
      setSavedId("");
      return;
    }
    rememberListing(body.listing);
    setMine((current) => [body.listing as Property, ...current]);
    setError("");
    setSavedId(body.listing.id);
    setTitle("");
    setAddress("");
    setDescription("");
    setPrice("");
    setArea("");
    setFile(null);
  }

  async function remove(id: string) {
    const response = await fetch(`/api/listings/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Cette annonce n’a pas pu être retirée.");
      return;
    }
    forgetListing(id);
    setMine((current) => current.filter((property) => property.id !== id));
  }

  if (!ready) return <p className="text-ink/70">Vérification du compte…</p>;
  if (!signedIn) {
    return (
      <p className="text-ink/70">
        Connectez-vous pour publier une annonce.{" "}
        <Link href="/connexion" className="underline decoration-gold underline-offset-4">
          Se connecter
        </Link>
      </p>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <form onSubmit={(event) => void submit(event)} className="rounded-3xl border border-line bg-paper p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-ink/60">Titre</span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} required className="w-full rounded-xl border border-line bg-ivory px-3 py-2" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-ink/60">Catégorie</span>
            <select value={category} onChange={(event) => changeCategory(event.target.value as PropertyCategory)} className="w-full rounded-xl border border-line bg-ivory px-3 py-2">
              {categories.map((item) => (
                <option key={item} value={item}>
                  {categoryLabel(item)}
                </option>
              ))}
            </select>
          </label>
          {visit ? null : (
            <>
              <label className="block text-sm">
                <span className="mb-1 block text-ink/60">Transaction</span>
                <select value={deal} onChange={(event) => setDeal(event.target.value as DealType)} className="w-full rounded-xl border border-line bg-ivory px-3 py-2">
                  <option value="location">Location</option>
                  <option value="vente">Vente</option>
                </select>
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-ink/60">Prix en USD</span>
                <input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" required className="w-full rounded-xl border border-line bg-ivory px-3 py-2" />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-ink/60">Surface en m²</span>
                <input value={area} onChange={(event) => setArea(event.target.value)} inputMode="decimal" required className="w-full rounded-xl border border-line bg-ivory px-3 py-2" />
              </label>
            </>
          )}
          <label className="block text-sm">
            <span className="mb-1 block text-ink/60">Commune</span>
            <select value={commune} onChange={(event) => changeCommune(event.target.value)} className="w-full rounded-xl border border-line bg-ivory px-3 py-2">
              {districts.map((district) => (
                <optgroup key={district} label={district}>
                  {communes
                    .filter((item) => item.district === district)
                    .map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-ink/60">Quartier</span>
            <select value={quartier} onChange={(event) => setQuartier(event.target.value)} className="w-full rounded-xl border border-line bg-ivory px-3 py-2">
              {quartiers.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-ink/60">Adresse</span>
            <input
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Numéro, avenue, repère"
              required
              className="w-full rounded-xl border border-line bg-ivory px-3 py-2"
            />
          </label>
          {!visit && showsRooms(category) ? (
            <label className="block text-sm">
              <span className="mb-1 block text-ink/60">Chambres</span>
              <input value={beds} onChange={(event) => setBeds(event.target.value)} inputMode="numeric" className="w-full rounded-xl border border-line bg-ivory px-3 py-2" />
            </label>
          ) : null}
          {visit || category === "terrain" ? null : (
            <label className="block text-sm">
              <span className="mb-1 block text-ink/60">Salles d’eau</span>
              <input value={baths} onChange={(event) => setBaths(event.target.value)} inputMode="numeric" className="w-full rounded-xl border border-line bg-ivory px-3 py-2" />
            </label>
          )}
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-ink/60">Description</span>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} required rows={4} className="w-full rounded-2xl border border-line bg-ivory px-3 py-2" />
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm text-ink/60">Photo</legend>
            <div className="flex flex-wrap gap-2">
              {photos.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPhoto(item.src);
                  }}
                  className={!file && photo === item.src ? "rounded-full bg-ink px-3 py-1 text-sm text-ivory" : "rounded-full border border-line px-3 py-1 text-sm"}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="mt-3 block text-sm"
              onChange={(event) => onPhoto(event.target.files?.[0])}
            />
          </fieldset>
        </div>
        <p className="mt-4 text-sm text-ink/60">
          {visit
            ? `La visite partira de ${quartier}, ${commune}. Le serveur revérifie l’adresse et la photo.`
            : `L’itinéraire de l’annonce partira de ${quartier}, ${commune}. Le serveur revérifie le prix et la photo.`}
        </p>
        {error ? <p className="mt-3 text-sm text-ink">{error}</p> : null}
        {savedId ? (
          <p className="mt-3 text-sm">
            Annonce publiée.{" "}
            <Link href={`/annonces/${savedId}`} className="underline decoration-gold underline-offset-4">
              Voir l’annonce
            </Link>
          </p>
        ) : null}
        <button type="submit" className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm text-ivory">
          {visit ? "Publier la visite" : "Publier l’annonce"}
        </button>
      </form>
      <section>
        <h2 className="font-serif text-3xl">Vos annonces</h2>
        <p className="mt-2 text-sm text-ink/70">Seul votre compte peut les retirer.</p>
        {mine.length === 0 ? (
          <p className="mt-6 text-ink/70">Aucune annonce publiée pour l’instant.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {mine.map((property) => (
              <li key={property.id} className="rounded-2xl border border-line bg-paper px-4 py-3">
                <Link href={`/annonces/${property.id}`} className="font-serif text-2xl">
                  {property.title}
                </Link>
                <p className="text-sm text-ink/60">
                  {property.quartier}, {property.commune}
                </p>
                <button type="button" onClick={() => void remove(property.id)} className="mt-2 text-sm text-ink/60">
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
