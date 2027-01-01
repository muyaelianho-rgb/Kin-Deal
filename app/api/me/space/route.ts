import { randomUUID } from "node:crypto";
import { readAccount } from "@/lib/auth";
import { rejectMutation } from "@/lib/guard";
import { sql } from "@/lib/db";
import { getSeedProperty } from "@/lib/properties";
import { getPublicListing } from "@/lib/listing-store";

export async function GET(request: Request) {
  const account = await readAccount(request);
  if (!account) return Response.json({ error: "Connectez-vous." }, { status: 401, headers: { "cache-control": "private, no-store" } });
  return Response.json(await readSpace(account.id), { headers: { "cache-control": "private, no-store" } });
}

export async function PUT(request: Request) {
  const blocked = await rejectMutation(request, "space", 60, 15 * 60 * 1000);
  if (blocked) return blocked;
  const account = await readAccount(request);
  if (!account) return Response.json({ error: "Connectez-vous." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as {
    savedIds?: unknown;
    tourIds?: unknown;
    leaseId?: unknown;
  } | null;
  if (!body) return Response.json({ error: "Formulaire illisible." }, { status: 400 });
  const savedIds = ids(body.savedIds);
  const tourIds = ids(body.tourIds);
  const leaseId = typeof body.leaseId === "string" ? body.leaseId : null;
  if (!savedIds || !tourIds) return Response.json({ error: "Liste invalide." }, { status: 400 });
  for (const id of [...savedIds, ...tourIds, ...(leaseId ? [leaseId] : [])]) {
    if (!(await knownProperty(id))) return Response.json({ error: "Bien inconnu." }, { status: 400 });
  }
  await sql("delete from saved_items where user_id = $1", [account.id]);
  for (const id of savedIds) {
    await sql("insert into saved_items (user_id, property_id, kind) values ($1, $2, 'saved')", [account.id, id]);
  }
  for (const id of tourIds) {
    await sql("insert into saved_items (user_id, property_id, kind) values ($1, $2, 'tour')", [account.id, id]);
  }
  if (leaseId) {
    const leased = getSeedProperty(leaseId) ?? (await getPublicListing(leaseId));
    if (!leased || leased.deal !== "location") {
      return Response.json({ error: "Ce lieu ne se suit pas comme un bail." }, { status: 400 });
    }
    await sql("insert into saved_items (user_id, property_id, kind) values ($1, $2, 'lease')", [account.id, leaseId]);
  }
  return Response.json(await readSpace(account.id), { headers: { "cache-control": "private, no-store" } });
}

export async function POST(request: Request) {
  const blocked = await rejectMutation(request, "space", 60, 15 * 60 * 1000);
  if (blocked) return blocked;
  const account = await readAccount(request);
  if (!account) return Response.json({ error: "Connectez-vous." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { propertyId?: unknown; message?: unknown } | null;
  const propertyId = typeof body?.propertyId === "string" ? body.propertyId : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!(await knownProperty(propertyId))) return Response.json({ error: "Bien inconnu." }, { status: 400 });
  if (message.length < 2 || message.length > 400) return Response.json({ error: "Écrivez votre demande." }, { status: 400 });
  await sql("insert into maintenance_requests (id, user_id, property_id, message) values ($1, $2, $3, $4)", [
    randomUUID(),
    account.id,
    propertyId,
    message,
  ]);
  return Response.json(await readSpace(account.id), { status: 201, headers: { "cache-control": "private, no-store" } });
}

async function readSpace(userId: string) {
  const items = await sql<{ property_id: string; kind: string }>(
    "select property_id, kind from saved_items where user_id = $1",
    [userId],
  );
  const requests = await sql<{ id: string; property_id: string; message: string; created_at: string | Date }>(
    "select id, property_id, message, created_at from maintenance_requests where user_id = $1 order by created_at desc",
    [userId],
  );
  return {
    savedIds: items.filter((item) => item.kind === "saved").map((item) => item.property_id),
    tourIds: items.filter((item) => item.kind === "tour").map((item) => item.property_id),
    leaseId: items.find((item) => item.kind === "lease")?.property_id ?? null,
    requests: requests.map((request) => ({
      id: request.id,
      propertyId: request.property_id,
      message: request.message,
      createdAt: new Date(request.created_at).toISOString(),
    })),
  };
}

function ids(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > 40) return null;
  if (!value.every((item) => typeof item === "string" && item.length < 80)) return null;
  return [...new Set(value)];
}

async function knownProperty(id: string): Promise<boolean> {
  if (getSeedProperty(id)) return true;
  return (await getPublicListing(id)) !== null;
}
