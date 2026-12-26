"use client";

import { communes, districts, quartiersFor } from "@/lib/kinshasa";
import { categories } from "@/lib/properties";
import { categoryLabel } from "@/lib/format";
import type { ListingQuery } from "@/lib/types";

export function ListingFilters({
  query,
  onChange,
  submitLabel,
}: {
  query: ListingQuery;
  onChange: (next: ListingQuery) => void;
  submitLabel?: string;
}) {
  const quartiers = quartiersFor(query.commune);

  return (
    <form
      className="grid gap-3 rounded-3xl border border-line bg-paper p-4 md:grid-cols-2 lg:grid-cols-3"
      onSubmit={submitLabel ? undefined : (event) => event.preventDefault()}
      action={submitLabel ? "/annonces" : undefined}
      method={submitLabel ? "get" : undefined}
    >
      <label className="block text-sm md:col-span-2 lg:col-span-3">
        <span className="mb-1 block text-ink/60">Recherche</span>
        <input
          name="q"
          value={query.q}
          onChange={(event) => onChange({ ...query, q: event.target.value })}
          placeholder="Titre, adresse, quartier, commune"
          className="w-full rounded-xl border border-line bg-ivory px-3 py-2 outline-none focus:border-ink"
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-ink/60">Catégorie</span>
        <select
          name="categorie"
          value={query.category}
          onChange={(event) => onChange({ ...query, category: event.target.value as ListingQuery["category"] })}
          className="w-full rounded-xl border border-line bg-ivory px-3 py-2"
        >
          <option value="tous">Toutes</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {categoryLabel(category)}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-ink/60">Transaction</span>
        <select
          name="deal"
          value={query.deal}
          onChange={(event) => onChange({ ...query, deal: event.target.value as ListingQuery["deal"] })}
          className="w-full rounded-xl border border-line bg-ivory px-3 py-2"
        >
          <option value="tous">Tout</option>
          <option value="location">Location</option>
          <option value="vente">Vente</option>
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-ink/60">Commune</span>
        <select
          name="commune"
          value={query.commune}
          onChange={(event) => onChange({ ...query, commune: event.target.value, quartier: "" })}
          className="w-full rounded-xl border border-line bg-ivory px-3 py-2"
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
      <label className="block text-sm">
        <span className="mb-1 block text-ink/60">Quartier</span>
        <select
          name="quartier"
          value={query.quartier}
          onChange={(event) => onChange({ ...query, quartier: event.target.value })}
          className="w-full rounded-xl border border-line bg-ivory px-3 py-2"
        >
          <option value="">Tous</option>
          {quartiers.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {submitLabel ? (
        <div className="flex items-end">
          <button type="submit" className="rounded-full bg-ink px-5 py-2.5 text-sm text-ivory">
            {submitLabel}
          </button>
        </div>
      ) : null}
    </form>
  );
}
