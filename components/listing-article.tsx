import Link from "next/link";
import { PropertyActions } from "@/components/property-actions";
import { PropertyLocation } from "@/components/property-location";
import { PropertyPhoto } from "@/components/property-photo";
import { VirtualTour } from "@/components/virtual-tour";
import { categoryLabel, dealLabel, formatMoney, formatPlace, isVisitPlace, showsRooms } from "@/lib/format";
import type { Property } from "@/lib/types";

export function ListingArticle({ property }: { property: Property }) {
  const visit = isVisitPlace(property.category);

  return (
    <article>
      <Link href="/annonces" className="text-sm text-ink/60 underline decoration-gold underline-offset-4">
        Retour aux annonces
      </Link>
      <div className="relative mt-4 aspect-[16/9] overflow-hidden bg-ink sm:aspect-[16/8]">
        <PropertyPhoto src={property.photo} alt="" priority sizes="100vw" className="object-cover" />
      </div>
      <div className="mt-7 grid gap-8 border-b border-ink/15 pb-8 lg:grid-cols-[1.35fr_0.65fr]">
        <div>
          <p className="text-sm text-ink/55">
            {categoryLabel(property.category)} · {formatPlace(property.commune, property.quartier)}
            {visit ? " · Visite" : ` · ${dealLabel(property.deal)}`}
          </p>
          <h1 className="mt-2 font-serif text-4xl leading-tight sm:text-[2.7rem]">{property.title}</h1>
          <p className="mt-3 text-ink/70">{property.address}, Kinshasa</p>
          <p className="mt-5 max-w-2xl leading-7">{property.description}</p>
          <PropertyActions property={property} />
        </div>
        <aside className="h-fit border-t border-ink/15 pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
          {visit ? (
            <>
              <p className="font-serif text-3xl">Visite</p>
              <p className="mt-3 text-sm leading-6 text-ink/70">
                Le lieu se parcourt avant le déplacement. L’adresse et l’itinéraire suivent.
              </p>
            </>
          ) : (
            <>
              <p className="font-serif text-3xl">
                {property.deal === "visite" ? null : formatMoney(property.price, property.deal)}
              </p>
              <ul className="mt-4 space-y-1 text-sm text-ink/70">
                <li>{property.area} m²</li>
                {showsRooms(property.category) ? (
                  <>
                    <li>
                      {property.beds} chambre{property.beds > 1 ? "s" : ""}
                    </li>
                    <li>
                      {property.baths} salle{property.baths > 1 ? "s" : ""} d’eau
                    </li>
                  </>
                ) : (
                  <li>{categoryLabel(property.category)}</li>
                )}
              </ul>
            </>
          )}
        </aside>
      </div>
      <PropertyLocation
        address={property.address}
        commune={property.commune}
        quartier={property.quartier}
        lat={property.lat}
        lng={property.lng}
        visit={visit}
      />
      {property.category === "terrain" ? null : <VirtualTour property={property} />}
    </article>
  );
}
