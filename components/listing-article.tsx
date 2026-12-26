import Link from "next/link";
import { PropertyActions } from "@/components/property-actions";
import { PropertyLocation } from "@/components/property-location";
import { PropertyPhoto } from "@/components/property-photo";
import { VirtualTour } from "@/components/virtual-tour";
import { categoryLabel, dealLabel, formatMoney, formatPlace, showsRooms } from "@/lib/format";
import type { Property } from "@/lib/types";

export function ListingArticle({ property }: { property: Property }) {
  return (
    <article>
      <Link href="/annonces" className="text-sm text-ink/60">
        Retour aux annonces
      </Link>
      <div className="relative mt-4 aspect-[16/8] overflow-hidden rounded-3xl bg-ink">
        <PropertyPhoto src={property.photo} alt="" priority sizes="100vw" className="object-cover" />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gold">
            {categoryLabel(property.category)} · {formatPlace(property.commune, property.quartier)} · {dealLabel(property.deal)}
          </p>
          <h1 className="mt-2 font-serif text-5xl">{property.title}</h1>
          <p className="mt-3 text-ink/70">{property.address}, Kinshasa</p>
          <p className="mt-6 max-w-2xl leading-7">{property.description}</p>
          <PropertyActions property={property} />
        </div>
        <aside className="h-fit rounded-3xl bg-ink p-6 text-ivory">
          <p className="font-serif text-3xl">{formatMoney(property.price, property.deal)}</p>
          <ul className="mt-6 space-y-2 text-sm text-ivory/80">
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
        </aside>
      </div>
      <PropertyLocation
        address={property.address}
        commune={property.commune}
        quartier={property.quartier}
        lat={property.lat}
        lng={property.lng}
      />
      {property.category === "terrain" ? null : <VirtualTour property={property} />}
    </article>
  );
}
