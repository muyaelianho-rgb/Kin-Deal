import { clientIp, readAccount } from "@/lib/auth";
import { recordEvent } from "@/lib/audit";
import { rejectMutation } from "@/lib/guard";
import { readListingInput } from "@/lib/listing-input";
import { insertListing, listPublicListings } from "@/lib/listing-store";
import { catalogPhoto, photoFromBytes } from "@/lib/photo";

export async function GET() {
  const listings = await listPublicListings();
  return Response.json({ listings }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const blocked = await rejectMutation(request, "publish", 20, 60 * 60 * 1000);
  if (blocked) return blocked;
  const account = await readAccount(request);
  if (!account) return Response.json({ error: "Connectez-vous pour publier." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Formulaire illisible." }, { status: 400 });

  const photo = await readPhoto(form);
  if (!photo) {
    await recordEvent("fichier", "Photo refusée.", clientIp(request));
    return Response.json({ error: "La photo doit être une image JPEG, PNG ou WebP de moins de 240 Ko." }, { status: 400 });
  }

  const checked = readListingInput(
    {
      title: form.get("title"),
      deal: form.get("deal"),
      category: form.get("category"),
      price: form.get("price"),
      commune: form.get("commune"),
      quartier: form.get("quartier"),
      address: form.get("address"),
      beds: form.get("beds"),
      baths: form.get("baths"),
      area: form.get("area"),
      description: form.get("description"),
    },
    photo,
  );
  if (typeof checked === "string") {
    await recordEvent("annonce", checked, clientIp(request));
    return Response.json({ error: checked }, { status: 400 });
  }

  const saved = await insertListing(account.id, checked);
  if (typeof saved === "string") return Response.json({ error: saved }, { status: 400 });
  return Response.json({ listing: saved }, { status: 201, headers: { "cache-control": "private, no-store" } });
}

async function readPhoto(form: FormData): Promise<string | null> {
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    if (file.size > 240_000) return null;
    const bytes = new Uint8Array(await file.arrayBuffer());
    return photoFromBytes(bytes);
  }
  const catalog = form.get("catalogPhoto");
  if (typeof catalog === "string" && catalogPhoto(catalog)) return catalog;
  return null;
}
