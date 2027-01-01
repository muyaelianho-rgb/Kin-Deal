import { PropertyCard } from "@/components/property-card";
import { VisitsBoard } from "@/components/visits-board";
import { listPublicListings } from "@/lib/listing-store";
import { properties } from "@/lib/properties";

export const metadata = { title: "Visites" };

export default async function VisitesPage() {
  const published = await listPublicListings().catch(() => []);
  const places = [...published, ...properties].filter(
    (property, index, all) =>
      property.deal === "visite" && all.findIndex((item) => item.id === property.id) === index,
  );

  return (
    <div>
      <p className="text-sm text-ink/55">Kinshasa</p>
      <h1 className="mt-2 font-serif text-4xl">Visites</h1>
      <p className="mt-3 max-w-xl text-ink/70">
        Hôtels et restaurants à parcourir avant de s’y rendre. L’adresse et l’itinéraire suivent.
      </p>
      <div className="mt-8">
        {places.length === 0 ? (
          <p className="text-ink/70">Aucun lieu à visiter pour l’instant.</p>
        ) : (
          places.map((property) => <PropertyCard key={property.id} property={property} layout="row" />)
        )}
      </div>
      <div className="mt-14">
        <p className="text-sm text-ink/55">Votre compte</p>
        <h2 className="mt-2 font-serif text-3xl">Visites enregistrées</h2>
        <div className="mt-8">
          <VisitsBoard />
        </div>
      </div>
    </div>
  );
}
