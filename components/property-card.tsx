import Image from "next/image";
import Link from "next/link";
import { dealLabel, formatMoney } from "@/lib/format";
import type { Property } from "@/lib/types";

export function PropertyCard({ property }: { property: Property }) {
  return (
    <Link href={`/annonces/${property.id}`} className="group block">
      <article>
        <div className="relative aspect-[4/3] overflow-hidden bg-ink">
          <Image
            src={property.photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </div>
        <p className="mt-4 text-sm text-ink/55">
          {property.neighborhood} · {dealLabel(property.deal)}
        </p>
        <h2 className="mt-1 font-serif text-2xl">{property.title}</h2>
        <p className="mt-1 text-sm text-ink/70">{property.address}</p>
        <p className="mt-3 text-sm">
          {formatMoney(property.price, property.deal)}
          <span className="mx-2 text-ink/30">·</span>
          {property.area} m²
          <span className="mx-2 text-ink/30">·</span>
          {property.beds} ch.
        </p>
      </article>
    </Link>
  );
}
