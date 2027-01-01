import { readAccount } from "@/lib/auth";
import { rejectMutation } from "@/lib/guard";
import { deleteListing, getPublicListing } from "@/lib/listing-store";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const listing = await getPublicListing(id);
  if (!listing) return Response.json({ error: "Annonce introuvable." }, { status: 404 });
  return Response.json({ listing }, { headers: { "cache-control": "no-store" } });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const blocked = await rejectMutation(request, "delete", 30, 15 * 60 * 1000);
  if (blocked) return blocked;
  const account = await readAccount(request);
  if (!account) return Response.json({ error: "Connectez-vous." }, { status: 401 });
  const { id } = await context.params;
  const removed = await deleteListing(id, account.id, account.role === "admin");
  if (!removed) return Response.json({ error: "Cette annonce ne vous appartient pas." }, { status: 404 });
  return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
}
