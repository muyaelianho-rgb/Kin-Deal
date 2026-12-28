export type DealType = "vente" | "location" | "visite";

export type PropertyCategory =
  | "appartement"
  | "maison"
  | "villa"
  | "studio"
  | "terrain"
  | "hotel"
  | "bureau"
  | "restaurant";

export type Room = {
  id: string;
  name: string;
  note: string;
  photo: string;
};

export type Property = {
  id: string;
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
  rooms: Room[];
};

export type ListingQuery = {
  q: string;
  deal: "tous" | DealType;
  category: "tous" | PropertyCategory;
  commune: string;
  quartier: string;
  autour: string;
  lat: number | null;
  lng: number | null;
  rayon: number;
};

export type MaintenanceRequest = {
  id: string;
  propertyId: string;
  message: string;
  createdAt: string;
};

export type SavedState = {
  savedIds: string[];
  tourIds: string[];
  leaseId: string | null;
  requests: MaintenanceRequest[];
};
