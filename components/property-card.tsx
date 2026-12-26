"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { dealLabel, formatMoney } from "@/lib/format";
import type { Property } from "@/lib/types";

export function PropertyCard({ property }: { property: Property }) {
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 320, damping: 24 }}>
      <Link href={`/annonces/${property.id}`} className="group block">
        <article>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink">
            <Image
              src={property.photo}
              alt=""
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-[1.06]"
            />
          </div>
          <p className="mt-4 text-xs uppercase tracking-[0.18em] text-gold">{property.neighborhood}</p>
          <div className="mt-1 flex items-baseline justify-between gap-3">
            <h2 className="font-serif text-2xl">{property.title}</h2>
            <span className="text-xs uppercase tracking-wide text-ink/50">{dealLabel(property.deal)}</span>
          </div>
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
    </motion.div>
  );
}
