"use client";

import { useState } from "react";
import { ListingFilters } from "@/components/listing-filters";
import type { ListingQuery } from "@/lib/types";

const initial: ListingQuery = {
  q: "",
  deal: "tous",
  category: "tous",
  commune: "",
  quartier: "",
  autour: "",
  lat: null,
  lng: null,
  rayon: 5,
};

export function HomeSearch() {
  const [query, setQuery] = useState(initial);
  return <ListingFilters query={query} onChange={setQuery} submitLabel="Voir les annonces" compact />;
}
