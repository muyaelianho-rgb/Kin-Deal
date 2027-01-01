import { getProperty } from "@/lib/properties";

export function catalogPrice(propertyId: string): number | null {
  return getProperty(propertyId)?.price ?? null;
}

export function priceMatchesCatalog(propertyId: string, offered: unknown): boolean {
  const price = catalogPrice(propertyId);
  return price !== null && typeof offered === "number" && Number.isFinite(offered) && offered === price;
}
