import { Suspense } from "react";
import { ListingBrowser } from "@/components/listing-browser";
import { parseDeal } from "@/lib/properties";

export const metadata = { title: "Annonces" };

export default async function AnnoncesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; deal?: string; quartier?: string }>;
}) {
  const params = await searchParams;

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-gold">Kinshasa</p>
      <h1 className="mt-3 font-serif text-5xl">Annonces</h1>
      <p className="mt-3 max-w-xl text-ink/70">Ventes et locations pour les particuliers.</p>
      <div className="mt-8">
        <Suspense>
          <ListingBrowser
            initial={{
              q: params.q ?? "",
              deal: parseDeal(params.deal),
              quartier: params.quartier ?? "",
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}
