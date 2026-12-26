export type DealType = "vente" | "location";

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
  price: number;
  neighborhood: string;
  address: string;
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
  quartier: string;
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
