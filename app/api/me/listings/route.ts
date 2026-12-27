import { readAccount } from "@/lib/auth";
import { listOwnerListings } from "@/lib/listing-store";

export async function GET(request: Request) {
  const account = await readAccount(request);
  if (!account) return Response.json({ error: "Connectez-vous." }, { status: 401, headers: { "cache-control": "private, no-store" } });
  const listings = await listOwnerListings(account.id);
  return Response.json({ listings }, { headers: { "cache-control": "private, no-store" } });
}
