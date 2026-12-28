import type { DealType, PropertyCategory } from "@/lib/types";

const money = new Intl.NumberFormat("fr-FR");
const longDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatMoney(amount: number, deal: Exclude<DealType, "visite">): string {
  const value = `${money.format(amount).replace(/[\u202f\u00a0]/g, " ")} USD`;
  switch (deal) {
    case "location":
      return `${value} / mois`;
    case "vente":
      return value;
    default: {
      const exhaustive: never = deal;
      return exhaustive;
    }
  }
}

export function dealLabel(deal: DealType): string {
  switch (deal) {
    case "location":
      return "Location";
    case "vente":
      return "Vente";
    case "visite":
      return "Visite";
    default: {
      const exhaustive: never = deal;
      return exhaustive;
    }
  }
}

export function isVisitPlace(category: PropertyCategory): boolean {
  switch (category) {
    case "hotel":
    case "restaurant":
      return true;
    case "appartement":
    case "maison":
    case "villa":
    case "studio":
    case "terrain":
    case "bureau":
      return false;
    default: {
      const exhaustive: never = category;
      return exhaustive;
    }
  }
}

export function categoryLabel(category: PropertyCategory): string {
  switch (category) {
    case "appartement":
      return "Appartement";
    case "maison":
      return "Maison";
    case "villa":
      return "Villa";
    case "studio":
      return "Studio";
    case "terrain":
      return "Terrain";
    case "hotel":
      return "Hôtel";
    case "bureau":
      return "Bureau";
    case "restaurant":
      return "Restaurant";
    default: {
      const exhaustive: never = category;
      return exhaustive;
    }
  }
}

export function showsRooms(category: PropertyCategory): boolean {
  switch (category) {
    case "appartement":
    case "maison":
    case "villa":
    case "studio":
    case "hotel":
      return true;
    case "terrain":
    case "bureau":
    case "restaurant":
      return false;
    default: {
      const exhaustive: never = category;
      return exhaustive;
    }
  }
}

export function formatPlace(commune: string, quartier: string): string {
  return `${quartier}, ${commune}`;
}

export function formatDate(iso: string): string {
  return longDate.format(new Date(iso));
}

export function nextDueDate(dueDay: number, from = new Date()): Date {
  const year = from.getFullYear();
  const month = from.getMonth();
  if (from.getDate() <= dueDay) {
    return new Date(year, month, dueDay);
  }
  return new Date(year, month + 1, dueDay);
}
