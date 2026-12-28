import { isKnownPlace, placeCenter } from "./kinshasa";
import { catalogPhoto, safeStoredPhoto } from "./photo";
import { categories } from "./properties";
import type { DealType, PropertyCategory } from "./types";

export type ListingInput = {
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

const MAX_PRICE = 20_000_000;

export function readListingInput(body: Record<string, unknown>, photo: string): ListingInput | string {
  const title = text(body.title);
  const address = text(body.address);
  const description = text(body.description);
  const category = text(body.category) as PropertyCategory;
  const deal = text(body.deal) as DealType;
  const commune = text(body.commune);
  const quartier = text(body.quartier);
  const price = whole(body.price);
  const area = whole(body.area);
  const beds = whole(body.beds);
  const baths = whole(body.baths);

  if (title.length < 4 || title.length > 80) return "Le titre doit contenir entre 4 et 80 caractères.";
  if (!categories.includes(category)) return "Choisissez une catégorie.";
  const visit = category === "hotel" || category === "restaurant";
  if (!visit && deal !== "vente" && deal !== "location") return "Choisissez une vente ou une location.";
  if (!visit && (price === null || price < 1 || price > MAX_PRICE)) {
    return "Indiquez un prix en dollars, entre 1 et 20 000 000.";
  }
  if (!isKnownPlace(commune, quartier)) return "Choisissez une commune et un quartier de Kinshasa.";
  if (address.length < 4 || address.length > 120) return "Indiquez l’adresse.";
  if (description.length < 12 || description.length > 600) return "Décrivez le lieu en quelques phrases.";
  if (!visit && (area === null || area < 1 || area > 100_000)) return "Indiquez la surface.";
  const bedMax = 20;
  if (!visit && (beds === null || beds < 0 || beds > bedMax)) return "Indiquez le nombre de chambres.";
  if (!visit && (baths === null || baths < 0 || baths > 40)) return "Indiquez le nombre de salles d’eau.";
  if (!catalogPhoto(photo) && !safeStoredPhoto(photo)) return "Choisissez une photo.";

  const center = placeCenter(commune, quartier);
  return {
    title,
    deal: visit ? "visite" : deal === "vente" ? "vente" : "location",
    category,
    price: visit ? 0 : (price ?? 0),
    commune,
    quartier,
    address,
    lat: center.lat,
    lng: center.lng,
    beds: visit || category === "terrain" || category === "bureau" ? 0 : (beds as number),
    baths: visit || category === "terrain" ? 0 : (baths as number),
    area: visit ? 0 : (area as number),
    photo,
    description,
  };
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function whole(value: unknown): number | null {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    return Math.round(value);
  }
  if (typeof value !== "string" || value.trim() === "") return null;
  if (!/^\d+([.,]\d+)?$/.test(value.trim())) return null;
  const parsed = Number(value.trim().replace(",", "."));
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed);
}
