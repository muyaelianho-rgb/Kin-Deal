"use client";

import { useEffect } from "react";
import { hydrateListings } from "@/lib/listings";
import { hydrateState } from "@/lib/store";

export function StoreHydrate() {
  useEffect(() => {
    hydrateState();
    hydrateListings();
  }, []);

  return null;
}
