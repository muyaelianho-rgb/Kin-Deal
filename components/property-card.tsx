"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { PropertyPhoto } from "@/components/property-photo";
import { categoryLabel, dealLabel, formatMoney, formatPlace, isVisitPlace, showsRooms } from "@/lib/format";
import type { Property } from "@/lib/types";

export function PropertyCard({ property, distance }: { property: Property; distance?: string }) {
  const visit = isVisitPlace(property.category);

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 320, damping: 24 }}>
      <Link href={`/annonces/${property.id}`} className="group block">
        <article>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink">
            <PropertyPhoto
              src={property.photo}
              alt=""
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-[1.06]"
            />
          </div>
          <p className="mt-4 text-xs uppercase tracking-[0.18em] text-gold">
            {categoryLabel(property.category)} · {formatPlace(property.commune, property.quartier)}
          </p>
          <div className="mt-1 flex items-baseline justify-between gap-3">
            <h2 className="font-serif text-2xl">{property.title}</h2>
            <span className="text-xs uppercase tracking-wide text-ink/50">{visit ? "Visite" : dealLabel(property.deal)}</span>
          </div>
          <p className="mt-1 text-sm text-ink/70">{property.address}</p>
          {visit ? (
            <p className="mt-3 text-sm">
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
            <p className="mt-3 text-sm">
              {property.deal === "visite" ? null : formatMoney(property.price, property.deal)}
              <span className="mx-2 text-ink/30">·</span>
              {property.area} m²
              {showsRooms(property.category) ? (
                <>
                  <span className="mx-2 text-ink/30">·</span>
                  {property.beds} ch.
                </>
              ) : null}
              {distance ? (
                <>
                  <span className="mx-2 text-ink/30">·</span>
                  {distance}
                </>
              ) : null}
            </p>
          )}
        </article>
      </Link>
    </motion.div>
  );
}
