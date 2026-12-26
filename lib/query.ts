import { getCommune, isKnownPlace, quartiersFor } from "@/lib/kinshasa";

export function parseCommune(value: string | undefined): string {
  if (!value) return "";
  return getCommune(value) ? value : "";
}

export function parseQuartier(commune: string, value: string | undefined): string {
  if (!value) return "";
  if (commune) return isKnownPlace(commune, value) ? value : "";
  return quartiersFor("").includes(value) ? value : "";
}
