import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { isVisitPlace } from "./format";
import type { ListingInput } from "./listing-input";
import { safeStoredPhoto } from "./photo";
import type { DealType, Property, PropertyCategory } from "./types";

type ListingRow = {
  id: string;
  owner_id: string;
  title: string;
  deal: string;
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

export async function listPublicListings(): Promise<Property[]> {
  const rows = await sql<ListingRow>(
    `select id, owner_id, title, deal, category, price, commune, quartier, address, lat, lng, beds, baths, area, photo, description
     from listings order by created_at desc`,
  );
  return rows.filter((row) => safeStoredPhoto(row.photo)).map(toProperty);
}

export async function listOwnerListings(ownerId: string): Promise<Property[]> {
  const rows = await sql<ListingRow>(
    `select id, owner_id, title, deal, category, price, commune, quartier, address, lat, lng, beds, baths, area, photo, description
     from listings where owner_id = $1 order by created_at desc`,
    [ownerId],
  );
  return rows.filter((row) => safeStoredPhoto(row.photo)).map(toProperty);
}

export async function getPublicListing(id: string): Promise<Property | null> {
  const rows = await sql<ListingRow>(
    `select id, owner_id, title, deal, category, price, commune, quartier, address, lat, lng, beds, baths, area, photo, description
     from listings where id = $1`,
    [id],
  );
  const row = rows[0];
  if (!row || !safeStoredPhoto(row.photo)) return null;
  return toProperty(row);
}

export async function insertListing(ownerId: string, input: ListingInput): Promise<Property | string> {
  const count = await sql<{ count: string | number }>("select count(*)::int as count from listings where owner_id = $1", [ownerId]);
  if (Number(count[0]?.count ?? 0) >= 20) return "Vous avez déjà publié 20 annonces.";
  const id = `publie-${randomUUID()}`;
  await sql(
    `insert into listings
      (id, owner_id, title, deal, category, price, commune, quartier, address, lat, lng, beds, baths, area, photo, description)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
    [
      id,
      ownerId,
      input.title,
      input.deal,
      input.category,
      input.price,
      input.commune,
      input.quartier,
      input.address,
      input.lat,
      input.lng,
      input.beds,
      input.baths,
      input.area,
      input.photo,
      input.description,
    ],
  );
  return toProperty({ id, owner_id: ownerId, ...input });
}

export async function deleteListing(id: string, ownerId: string, admin: boolean): Promise<boolean> {
  const rows = admin
    ? await sql<{ id: string }>("delete from listings where id = $1 returning id", [id])
    : await sql<{ id: string }>("delete from listings where id = $1 and owner_id = $2 returning id", [id, ownerId]);
  return rows.length > 0;
}

function storedDeal(category: PropertyCategory, deal: string): DealType {
  if (isVisitPlace(category)) return "visite";
  if (deal === "vente" || deal === "location") return deal;
  return "location";
}

function toProperty(row: ListingRow | (ListingInput & { id: string; owner_id: string })): Property {
  const visit = isVisitPlace(row.category);
  return {
    id: row.id,
    title: row.title,
    deal: storedDeal(row.category, row.deal),
    category: row.category,
    price: visit ? 0 : Number(row.price),
    commune: row.commune,
    quartier: row.quartier,
    address: row.address,
    lat: Number(row.lat),
    lng: Number(row.lng),
    beds: Number(row.beds),
    baths: Number(row.baths),
    area: Number(row.area),
    photo: row.photo,
    description: row.description,
    rooms: [
      {
        id: "vue",
        name: row.category === "terrain" ? "Parcelle" : "Vue principale",
        note: row.address,
        photo: row.photo,
      },
    ],
  };
}
