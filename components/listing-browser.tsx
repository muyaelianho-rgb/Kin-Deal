"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PropertyCard } from "@/components/property-card";
import { filterProperties, neighborhoods, properties } from "@/lib/properties";
import type { ListingQuery } from "@/lib/types";

export function ListingBrowser({ initial }: { initial: ListingQuery }) {
  const router = useRouter();
  const [query, setQuery] = useState(initial);
  const results = useMemo(() => filterProperties(properties, query), [query]);

  function update(next: ListingQuery) {
    setQuery(next);
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.deal !== "tous") params.set("deal", next.deal);
    if (next.quartier) params.set("quartier", next.quartier);
    const search = params.toString();
    router.replace(search ? `/annonces?${search}` : "/annonces", { scroll: false });
  }

  return (
    <div>
      <form
        className="grid gap-3 rounded-3xl border border-line bg-paper p-4 md:grid-cols-[1fr_180px_180px]"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Recherche</span>
          <input
            value={query.q}
            onChange={(event) => update({ ...query, q: event.target.value })}
            placeholder="Titre, adresse, quartier"
            className="w-full rounded-xl border border-line bg-ivory px-3 py-2 outline-none focus:border-ink"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Transaction</span>
          <select
            value={query.deal}
            onChange={(event) => update({ ...query, deal: event.target.value as ListingQuery["deal"] })}
            className="w-full rounded-xl border border-line bg-ivory px-3 py-2"
          >
            <option value="tous">Tout</option>
            <option value="location">Location</option>
            <option value="vente">Vente</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Quartier</span>
          <select
            value={query.quartier}
            onChange={(event) => update({ ...query, quartier: event.target.value })}
            className="w-full rounded-xl border border-line bg-ivory px-3 py-2"
          >
            <option value="">Tous</option>
            {neighborhoods.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </form>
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
