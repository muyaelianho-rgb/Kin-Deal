"use client";

import { useEffect } from "react";
import { hydrateState } from "@/lib/store";

export function StoreHydrate() {
  useEffect(() => {
    hydrateState();
  }, []);

  return null;
}
