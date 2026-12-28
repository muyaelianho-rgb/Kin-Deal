import Link from "next/link";
import { PropertyPhoto } from "@/components/property-photo";
import { categoryLabel, dealLabel, formatMoney, formatPlace, isVisitPlace, showsRooms } from "@/lib/format";
import type { Property } from "@/lib/types";

export function PropertyCard({
  property,
  distance,
  featured = false,
  layout = "stack",
}: {
  property: Property;
  distance?: string;
  featured?: boolean;
  layout?: "stack" | "row";
}) {
  const visit = isVisitPlace(property.category);
  const price = visit || property.deal === "visite" ? null : formatMoney(property.price, property.deal);
  const details = [
    `${property.area} m²`,
    showsRooms(property.category) ? `${property.beds} ch.` : null,
    distance ?? null,
  ]
    .filter(Boolean)
    .join(" · ");
  if (layout === "row") {
    return (
      <Link href={`/annonces/${property.id}`} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-ink/10 py-4 sm:grid-cols-[10.5rem_1fr] sm:gap-6">
        <div className="relative aspect-[4/3] overflow-hidden bg-ink">
          <PropertyPhoto
            src={property.photo}
            alt=""
            sizes="(min-width: 640px) 168px, 104px"
            className="object-cover"
          />
        </div>
        <article className="min-w-0 self-center">
          <p className="text-sm text-ink/55">
            {categoryLabel(property.category)} · {formatPlace(property.commune, property.quartier)}
            <span className="mx-2 text-ink/30">·</span>
            {visit ? "Visite" : dealLabel(property.deal)}
          </p>
          <div className="mt-1 flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-[1.35rem] leading-tight sm:text-[1.55rem]">{property.title}</h2>
            <p className="hidden shrink-0 font-serif text-lg sm:block">{visit ? "Visite" : price}</p>
          </div>
          <p className="mt-1 truncate text-sm text-ink/70">{property.address}</p>
          <p className="mt-2 text-sm text-ink/80">
            {visit ? (
              ["Visite virtuelle · Itinéraire", distance ?? null].filter(Boolean).join(" · ")
            ) : (
              <>
                {price ? <span className="sm:hidden">{price} · </span> : null}
                {details}
              </>
            )}
          </p>
        </article>
      </Link>
    );
  }

  return (
    <Link href={`/annonces/${property.id}`} className="group block">
      <article>
        <div className={`relative overflow-hidden bg-ink ${featured ? "aspect-[5/4]" : "aspect-[4/3]"}`}>
          <PropertyPhoto
            src={property.photo}
            alt=""
            sizes={featured ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
            className="object-cover"
          />
        </div>
        <p className="mt-3 text-sm text-ink/55">
          {categoryLabel(property.category)} · {formatPlace(property.commune, property.quartier)}
        </p>
        <div className="mt-1 flex items-baseline justify-between gap-3">
          <h2 className={`font-serif leading-tight ${featured ? "text-[1.85rem]" : "text-[1.45rem]"}`}>{property.title}</h2>
          <span className="shrink-0 text-sm text-ink/50">{visit ? "Visite" : dealLabel(property.deal)}</span>
        </div>
        <p className="mt-1 text-sm text-ink/70">{property.address}</p>
        {visit ? (
          <p className="mt-2 text-sm">
            Visite virtuelle
            <span className="mx-2 text-ink/30">·</span>
            Itinéraire
            {distance ? (
              <>
                <span className="mx-2 text-ink/30">·</span>
                {distance}
              </>
            ) : null}
          </p>
        ) : (
          <p className="mt-2 font-serif text-lg">
            {property.deal === "visite" ? null : formatMoney(property.price, property.deal)}
            <span className="mx-2 font-sans text-sm text-ink/45">
              {property.area} m²
              {showsRooms(property.category) ? ` · ${property.beds} ch.` : ""}
              {distance ? ` · ${distance}` : ""}
            </span>
          </p>
        )}
      </article>
    </Link>
  );
}
