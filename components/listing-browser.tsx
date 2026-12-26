"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ListingFilters } from "@/components/listing-filters";
import { PropertyCard } from "@/components/property-card";
import { getPublishedListings, getPublishedServerSnapshot, subscribeListings } from "@/lib/listings";
import { filterProperties, properties } from "@/lib/properties";
import type { ListingQuery } from "@/lib/types";

export function ListingBrowser({ initial }: { initial: ListingQuery }) {
  const router = useRouter();
  const [query, setQuery] = useState(initial);
  const published = useSyncExternalStore(subscribeListings, getPublishedListings, getPublishedServerSnapshot);
  const results = useMemo(() => filterProperties([...published, ...properties], query), [published, query]);

  function update(next: ListingQuery) {
    setQuery(next);
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.category !== "tous") params.set("categorie", next.category);
    if (next.deal !== "tous") params.set("deal", next.deal);
    if (next.commune) params.set("commune", next.commune);
    if (next.quartier) params.set("quartier", next.quartier);
    const search = params.toString();
    router.replace(search ? `/annonces?${search}` : "/annonces", { scroll: false });
  }

  return (
    <div>
      <ListingFilters query={query} onChange={update} />
      <p className="mt-6 text-sm text-ink/60">
        {results.length} bien{results.length > 1 ? "s" : ""}
      </p>
      <AnimatePresence mode="wait">
        {results.length === 0 ? (
          <motion.p
            key="empty"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-8 font-serif text-3xl"
          >
            Aucun bien pour cette recherche.
          </motion.p>
        ) : (
          <motion.div layout className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {results.map((property) => (
                <motion.div
                  key={property.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.28 }}
                >
                  <PropertyCard property={property} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
