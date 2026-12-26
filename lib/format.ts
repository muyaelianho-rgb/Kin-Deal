import type { DealType } from "@/lib/types";

const money = new Intl.NumberFormat("fr-FR");
const longDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatMoney(amount: number, deal: DealType): string {
  const value = `${money.format(amount)} USD`;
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
    default: {
      const exhaustive: never = deal;
      return exhaustive;
    }
  }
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
