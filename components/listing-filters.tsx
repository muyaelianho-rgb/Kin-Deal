"use client";

import { useState } from "react";
import { communes, districts, getCommune, quartiersFor } from "@/lib/kinshasa";
import { categoryLabel } from "@/lib/format";
import { nearbyRadii } from "@/lib/nearby";
import { categories } from "@/lib/properties";
import type { ListingQuery } from "@/lib/types";

export function ListingFilters({
  query,
  onChange,
  submitLabel,
  compact = false,
}: {
  query: ListingQuery;
  onChange: (next: ListingQuery) => void;
  submitLabel?: string;
  compact?: boolean;
}) {
  const quartiers = quartiersFor(query.commune);
  const [locateError, setLocateError] = useState("");

  function setAround(autour: string) {
    if (!autour) {
      onChange({ ...query, autour: "", lat: null, lng: null });
      return;
    }
    if (autour === "moi") {
      onChange({ ...query, autour: "moi" });
      locate();
      return;
    }
    const commune = getCommune(autour);
    if (!commune) return;
    setLocateError("");
    onChange({ ...query, autour: commune.name, lat: commune.lat, lng: commune.lng });
  }

  function locate() {
    if (!navigator.geolocation) {
      setLocateError("Cet appareil ne donne pas la position. Choisissez une commune.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocateError("");
        onChange({
          ...query,
          autour: "moi",
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        setLocateError("La position n’est pas disponible. Choisissez une commune pour chercher à proximité.");
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }

  return (
    <form
      className={
        compact
          ? "grid gap-x-6 gap-y-4 border-y border-ink/15 py-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_auto]"
          : "grid gap-x-6 gap-y-4 border-y border-ink/15 py-4 md:grid-cols-2 lg:grid-cols-3"
      }
      onSubmit={(event) => {
        if (!submitLabel) {
          event.preventDefault();
          return;
        }
        if (query.autour === "moi" && (query.lat === null || query.lng === null)) {
          event.preventDefault();
          locate();
        }
      }}
      action={submitLabel ? "/annonces" : undefined}
      method={submitLabel ? "get" : undefined}
    >
      <label className={compact ? "block text-sm sm:col-span-2 lg:col-span-1" : "block text-sm md:col-span-2 lg:col-span-3"}>
        <span className="mb-1 block text-ink/60">Recherche</span>
        <input
          name="q"
          value={query.q}
          onChange={(event) => onChange({ ...query, q: event.target.value })}
          placeholder="Titre, adresse, quartier, commune"
          className="field"
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-ink/60">Catégorie</span>
        <select
          name="categorie"
          value={query.category}
          onChange={(event) => onChange({ ...query, category: event.target.value as ListingQuery["category"] })}
          className="field"
        >
          <option value="tous">Toutes</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {categoryLabel(category)}
            </option>
          ))}
        </select>
      </label>
      {compact ? null : (
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Transaction</span>
          <select
            name="deal"
            value={query.deal}
            onChange={(event) => onChange({ ...query, deal: event.target.value as ListingQuery["deal"] })}
            className="field"
          >
            <option value="tous">Tout</option>
            <option value="location">Location</option>
            <option value="vente">Vente</option>
            <option value="visite">Visite</option>
          </select>
        </label>
      )}
      <label className="block text-sm">
        <span className="mb-1 block text-ink/60">Commune</span>
        <select
          name="commune"
          value={query.commune}
          onChange={(event) => onChange({ ...query, commune: event.target.value, quartier: "" })}
          className="field"
        >
          <option value="">Toutes</option>
          {districts.map((district) => (
            <optgroup key={district} label={district}>
              {communes
                .filter((commune) => commune.district === district)
                .map((commune) => (
                  <option key={commune.name} value={commune.name}>
                    {commune.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      {compact ? null : (
        <>
          <label className="block text-sm">
            <span className="mb-1 block text-ink/60">Quartier</span>
            <select
              name="quartier"
              value={query.quartier}
              onChange={(event) => onChange({ ...query, quartier: event.target.value })}
              className="field"
            >
              <option value="">Tous</option>
              {quartiers.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-ink/60">À proximité de</span>
            <select
              name="autour"
              value={query.autour}
              onChange={(event) => setAround(event.target.value)}
              className="field"
            >
              <option value="">Toute la ville</option>
              <option value="moi">Ma position</option>
              {communes.map((commune) => (
                <option key={commune.name} value={commune.name}>
                  {commune.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-ink/60">Rayon</span>
            <select
              name="rayon"
              value={query.rayon}
              onChange={(event) => onChange({ ...query, rayon: Number(event.target.value) })}
              className="field"
            >
              {nearbyRadii.map((radius) => (
                <option key={radius} value={radius}>
                  {radius} km
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      {query.autour === "moi" && query.lat !== null && query.lng !== null ? (
        <>
          <input type="hidden" name="lat" value={query.lat} />
          <input type="hidden" name="lng" value={query.lng} />
        </>
      ) : null}
      {locateError ? (
        <p className={compact ? "text-sm text-ink/70 sm:col-span-2 lg:col-span-4" : "text-sm text-ink/70 md:col-span-2 lg:col-span-3"}>
          {locateError}
        </p>
      ) : null}
      {submitLabel ? (
        <div className="flex items-end">
          <button type="submit" className="btn">
            {submitLabel}
          </button>
        </div>
      ) : null}
    </form>
  );
}
