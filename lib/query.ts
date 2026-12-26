import { getCommune, isKnownPlace, quartiersFor } from "@/lib/kinshasa";
import { parseCoordinate, parseRadius } from "@/lib/nearby";
import type { ListingQuery } from "@/lib/types";

export function parseCommune(value: string | undefined): string {
  if (!value) return "";
  return getCommune(value) ? value : "";
}

export function parseQuartier(commune: string, value: string | undefined): string {
  if (!value) return "";
  if (commune) return isKnownPlace(commune, value) ? value : "";
  return quartiersFor("").includes(value) ? value : "";
}

export function parseNearby(params: {
  autour?: string;
  lat?: string;
  lng?: string;
  rayon?: string;
}): Pick<ListingQuery, "autour" | "lat" | "lng" | "rayon"> {
  const rayon = parseRadius(params.rayon);
  if (params.autour === "moi") {
    const lat = parseCoordinate(params.lat, -90, 90);
    const lng = parseCoordinate(params.lng, -180, 180);
    if (lat === null || lng === null) return { autour: "", lat: null, lng: null, rayon };
    return { autour: "moi", lat, lng, rayon };
  }
  const commune = params.autour ? getCommune(params.autour) : undefined;
  if (!commune) return { autour: "", lat: null, lng: null, rayon };
  return { autour: commune.name, lat: commune.lat, lng: commune.lng, rayon };
}
