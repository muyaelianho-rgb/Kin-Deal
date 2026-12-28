"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ListingFilters } from "@/components/listing-filters";
import { PropertyCard } from "@/components/property-card";
import { categoryLabel } from "@/lib/format";
import { getPublishedListings, getPublishedServerSnapshot, subscribeListings } from "@/lib/listings";
import { distanceKm, formatDistance } from "@/lib/nearby";
import { categories, filterProperties, properties } from "@/lib/properties";
import type { ListingQuery } from "@/lib/types";

function queryKey(query: ListingQuery) {
  return [
    query.q,
    query.deal,
    query.category,
    query.commune,
    query.quartier,
    query.autour,
    query.lat,
    query.lng,
    query.rayon,
  ].join("|");
}

export function ListingBrowser({ initial }: { initial: ListingQuery }) {
  const router = useRouter();
  const [query, setQuery] = useState(initial);
  const [seenKey, setSeenKey] = useState(() => queryKey(initial));
  const published = useSyncExternalStore(subscribeListings, getPublishedListings, getPublishedServerSnapshot);
  const results = useMemo(() => filterProperties([...published, ...properties], query), [published, query]);
  const initialKey = queryKey(initial);

  if (seenKey !== initialKey) {
    setSeenKey(initialKey);
    setQuery(initial);
  }

  function update(next: ListingQuery) {
    setQuery(next);
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.category !== "tous") params.set("categorie", next.category);
    if (next.deal !== "tous") params.set("deal", next.deal);
    if (next.commune) params.set("commune", next.commune);
    if (next.quartier) params.set("quartier", next.quartier);
    const located = next.autour === "moi" && next.lat !== null && next.lng !== null;
    if (next.autour && (next.autour !== "moi" || located)) params.set("autour", next.autour);
    if (located) {
      params.set("lat", String(next.lat));
      params.set("lng", String(next.lng));
    }
    if (next.autour && (next.autour !== "moi" || located)) params.set("rayon", String(next.rayon));
    const search = params.toString();
    router.replace(search ? `/annonces?${search}` : "/annonces", { scroll: false });
  }

  return (
    <div>
      <ListingFilters query={query} onChange={update} />
      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm" role="group" aria-label="Catégories">
        <button
          type="button"
          onClick={() => update({ ...query, category: "tous" })}
          className={query.category === "tous" ? "text-ink underline decoration-gold underline-offset-4" : "text-ink/60 hover:text-ink"}
        >
          Toutes
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => update({ ...query, category })}
            className={
              query.category === category ? "text-ink underline decoration-gold underline-offset-4" : "text-ink/60 hover:text-ink"
            }
          >
            {categoryLabel(category)}
          </button>
        ))}
      </div>
      <p className="mt-6 text-sm text-ink/60">
        {results.length} résultat{results.length > 1 ? "s" : ""}
      </p>
      {results.length === 0 ? (
        <p className="mt-8 font-serif text-3xl">Aucun résultat pour cette recherche.</p>
      ) : (
        <div className="mt-4 border-t border-ink/15">
          {results.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              layout="row"
              distance={
                query.lat !== null && query.lng !== null && query.autour
                  ? formatDistance(distanceKm(query.lat, query.lng, property.lat, property.lng))
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
