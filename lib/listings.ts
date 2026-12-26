import { isKnownPlace, placeCenter } from "./kinshasa";
import { categories, getSeedProperty, properties } from "./properties";
import type { DealType, Property, PropertyCategory } from "./types";

const KEY = "kin-deal.listings.v1";
const MAX_LISTINGS = 20;
const MAX_PHOTO = 350_000;

export type ListingDraft = {
  title: string;
  deal: DealType;
  category: PropertyCategory;
  price: number;
  commune: string;
  quartier: string;
  address: string;
  lat: number;
  lng: number;
  beds: number;
  baths: number;
  area: number;
  photo: string;
  description: string;
};

const noListings: Property[] = [];
let current: Property[] = noListings;
const listeners = new Set<() => void>();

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
  current = readListings();
  emit();
}

export function catalog(): Property[] {
  return [...current, ...properties];
}

export function findListing(id: string): Property | undefined {
  return current.find((property) => property.id === id) ?? getSeedProperty(id);
}

export function publishListing(draft: ListingDraft): Property | string {
  const checked = validateDraft(draft);
  if (typeof checked === "string") return checked;
  if (current.length >= MAX_LISTINGS) return "Vous avez déjà publié 20 annonces sur cet appareil.";

  const property: Property = {
    ...checked,
    id: `publie-${crypto.randomUUID()}`,
    rooms: [
      {
        id: "vue",
        name: checked.category === "terrain" ? "Parcelle" : "Vue principale",
        note: checked.address,
        photo: checked.photo,
      },
    ],
  };
  current = [property, ...current];
  writeListings(current);
  emit();
  return property;
}

export function removeListing(id: string): void {
  current = current.filter((property) => property.id !== id);
  writeListings(current);
  emit();
}

function readListings(): Property[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStoredProperty).slice(0, MAX_LISTINGS);
  } catch {
    return [];
  }
}

function writeListings(listings: Property[]): void {
  window.localStorage.setItem(KEY, JSON.stringify(listings));
}

function validateDraft(draft: ListingDraft): ListingDraft | string {
  const title = draft.title.trim();
  const address = draft.address.trim();
  const description = draft.description.trim();
  if (title.length < 4 || title.length > 80) return "Le titre doit contenir entre 4 et 80 caractères.";
  if (!categories.includes(draft.category)) return "Choisissez une catégorie.";
  if (draft.deal !== "vente" && draft.deal !== "location") return "Choisissez une vente ou une location.";
  if (!Number.isFinite(draft.price) || draft.price <= 0) return "Indiquez un prix en dollars.";
  if (!isKnownPlace(draft.commune, draft.quartier)) return "Choisissez une commune et un quartier de Kinshasa.";
  if (address.length < 4 || address.length > 120) return "Indiquez l’adresse du bien.";
  if (description.length < 12 || description.length > 600) return "Décrivez le bien en quelques phrases.";
  if (!Number.isFinite(draft.area) || draft.area <= 0) return "Indiquez la surface.";
  if (!Number.isFinite(draft.beds) || draft.beds < 0 || draft.beds > 20) return "Indiquez le nombre de chambres.";
  if (!Number.isFinite(draft.baths) || draft.baths < 0 || draft.baths > 20) return "Indiquez le nombre de salles d’eau.";
  if (!isSafePhoto(draft.photo)) return "Choisissez une photo du bien.";
  const center = placeCenter(draft.commune, draft.quartier);
  const lat = Number.isFinite(draft.lat) ? draft.lat : center.lat;
  const lng = Number.isFinite(draft.lng) ? draft.lng : center.lng;
  if (lat < -5.1 || lat > -3.9 || lng < 15.1 || lng > 16.6) return "La localisation doit rester dans la ville de Kinshasa.";
  return {
    ...draft,
    title,
    address,
    description,
    lat,
    lng,
    price: Math.round(draft.price),
    area: Math.round(draft.area),
    beds: Math.round(draft.beds),
    baths: Math.round(draft.baths),
  };
}

function isSafePhoto(photo: string): boolean {
  if (photo.startsWith("/photos/") && !photo.includes("..")) return true;
  const allowed =
    photo.startsWith("data:image/jpeg;base64,") ||
    photo.startsWith("data:image/png;base64,") ||
    photo.startsWith("data:image/webp;base64,");
  if (!allowed) return false;
  return photo.length <= MAX_PHOTO;
}

function isStoredProperty(value: unknown): value is Property {
  if (!value || typeof value !== "object") return false;
  const property = value as Partial<Property>;
  return (
    typeof property.id === "string" &&
    property.id.startsWith("publie-") &&
    typeof property.title === "string" &&
    (property.deal === "vente" || property.deal === "location") &&
    categories.includes(property.category as PropertyCategory) &&
    typeof property.price === "number" &&
    typeof property.commune === "string" &&
    typeof property.quartier === "string" &&
    isKnownPlace(property.commune, property.quartier) &&
    typeof property.address === "string" &&
    typeof property.lat === "number" &&
    typeof property.lng === "number" &&
    typeof property.beds === "number" &&
    typeof property.baths === "number" &&
    typeof property.area === "number" &&
    typeof property.photo === "string" &&
    isSafePhoto(property.photo) &&
    typeof property.description === "string" &&
    Array.isArray(property.rooms)
  );
}
