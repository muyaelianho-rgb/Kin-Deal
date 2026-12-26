"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { communes, districts, placeCenter, quartiersFor } from "@/lib/kinshasa";
import { categoryLabel, showsRooms } from "@/lib/format";
import {
  getPublishedListings,
  getPublishedServerSnapshot,
  publishListing,
  removeListing,
  subscribeListings,
} from "@/lib/listings";
import { categories } from "@/lib/properties";
import type { DealType, PropertyCategory } from "@/lib/types";

const photos = [
  { src: "/photos/villa.jpg", label: "Villa" },
  { src: "/photos/apartment.jpg", label: "Immeuble" },
  { src: "/photos/garden.jpg", label: "Jardin" },
  { src: "/photos/living.jpg", label: "Séjour" },
  { src: "/photos/suite.jpg", label: "Chambre" },
];

export function PublishForm() {
  const published = useSyncExternalStore(subscribeListings, getPublishedListings, getPublishedServerSnapshot);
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
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState("");
  const quartiers = useMemo(() => quartiersFor(commune), [commune]);
  const center = placeCenter(commune, quartier);

  function changeCommune(next: string) {
    setCommune(next);
    setQuartier(quartiersFor(next)[0] ?? "");
  }

  function changeCategory(next: PropertyCategory) {
    setCategory(next);
    if (photo.startsWith("/photos/")) {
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

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choisissez une image.");
      return;
    }
    if (file.size > 240_000) {
      setError("La photo doit rester sous 240 Ko.");
      return;
    }
    const data = await readFile(file);
    setPhoto(data);
    setError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = publishListing({
      title,
      deal,
      category,
      price: Number(price),
      commune,
      quartier,
      address,
      lat: center.lat,
      lng: center.lng,
      beds: showsRooms(category) ? Number(beds) : 0,
      baths: category === "terrain" ? 0 : Number(baths),
      area: Number(area),
      photo,
      description,
    });
    if (typeof result === "string") {
      setError(result);
      setSavedId("");
      return;
    }
    setError("");
    setSavedId(result.id);
    setTitle("");
    setAddress("");
    setDescription("");
    setPrice("");
    setArea("");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <form onSubmit={submit} className="rounded-3xl border border-line bg-paper p-6">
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
          {showsRooms(category) ? (
            <label className="block text-sm">
              <span className="mb-1 block text-ink/60">Chambres</span>
              <input value={beds} onChange={(event) => setBeds(event.target.value)} inputMode="numeric" className="w-full rounded-xl border border-line bg-ivory px-3 py-2" />
            </label>
          ) : null}
          {category === "terrain" ? null : (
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
                  onClick={() => setPhoto(item.src)}
                  className={photo === item.src ? "rounded-full bg-ink px-3 py-1 text-sm text-ivory" : "rounded-full border border-line px-3 py-1 text-sm"}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="mt-3 block text-sm"
              onChange={(event) => void onPhoto(event.target.files?.[0])}
            />
          </fieldset>
        </div>
        <p className="mt-4 text-sm text-ink/60">
          L’itinéraire de l’annonce partira de {quartier}, {commune}.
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
          Publier l’annonce
        </button>
      </form>
      <section>
        <h2 className="font-serif text-3xl">Vos annonces</h2>
        <p className="mt-2 text-sm text-ink/70">Elles apparaissent dans Annonces sur cet appareil.</p>
        {published.length === 0 ? (
          <p className="mt-6 text-ink/70">Aucune annonce publiée pour l’instant.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {published.map((property) => (
              <li key={property.id} className="rounded-2xl border border-line bg-paper px-4 py-3">
                <Link href={`/annonces/${property.id}`} className="font-serif text-2xl">
                  {property.title}
                </Link>
                <p className="text-sm text-ink/60">
                  {property.quartier}, {property.commune}
                </p>
                <button type="button" onClick={() => removeListing(property.id)} className="mt-2 text-sm text-ink/60">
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

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
