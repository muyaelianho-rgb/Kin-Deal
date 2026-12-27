import { getSeedProperty } from "./properties";
import type { Property } from "./types";

const noListings: Property[] = [];
let current: Property[] = noListings;
const listeners = new Set<() => void>();
let loading: Promise<void> | null = null;

function emit(): void {
  for (const listener of listeners) listener();
}

export function subscribeListings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getPublishedListings(): Property[] {
  return current;
}

export function getPublishedServerSnapshot(): Property[] {
  return noListings;
}

export function hydrateListings(): void {
  loading ??= fetch("/api/listings", { cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) return;
      const body = (await response.json()) as { listings?: Property[] };
      current = Array.isArray(body.listings) ? body.listings : [];
      emit();
    })
    .catch(() => undefined)
    .finally(() => {
      loading = null;
    });
}

export function rememberListing(property: Property): void {
  current = [property, ...current.filter((item) => item.id !== property.id)];
  emit();
}

export function forgetListing(id: string): void {
  current = current.filter((property) => property.id !== id);
  emit();
}

export function findListing(id: string): Property | undefined {
  return current.find((property) => property.id === id) ?? getSeedProperty(id);
}
