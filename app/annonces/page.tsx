import { Suspense } from "react";
import { ListingBrowser } from "@/components/listing-browser";
import { parseCategory, parseDeal } from "@/lib/properties";
import { parseCommune, parseNearby, parseQuartier } from "@/lib/query";

export const metadata = { title: "Annonces" };

export default async function AnnoncesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    deal?: string;
    categorie?: string;
    commune?: string;
    quartier?: string;
    autour?: string;
    lat?: string;
    lng?: string;
    rayon?: string;
  }>;
}) {
  const params = await searchParams;
  const commune = parseCommune(params.commune);
  const nearby = parseNearby(params);

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-gold">Kinshasa</p>
      <h1 className="mt-3 font-serif text-5xl">Annonces</h1>
      <p className="mt-3 max-w-xl text-ink/70">
        Logements, terrains et bureaux, par commune, quartier et proximité. Hôtels et restaurants pour la visite et l’itinéraire.
      </p>
      <div className="mt-8">
        <Suspense>
          <ListingBrowser
            initial={{
              q: params.q ?? "",
              deal: parseDeal(params.deal),
              category: parseCategory(params.categorie),
              commune,
              quartier: parseQuartier(commune, params.quartier),
              ...nearby,
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}
