import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyActions } from "@/components/property-actions";
import { VirtualTour } from "@/components/virtual-tour";
import { dealLabel, formatMoney } from "@/lib/format";
import { getProperty, properties } from "@/lib/properties";

export function generateStaticParams() {
  return properties.map((property) => ({ id: property.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const property = getProperty(id);
  return { title: property?.title ?? "Annonce" };
}

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = getProperty(id);
  if (!property) notFound();

  return (
    <article>
      <Link href="/annonces" className="text-sm text-ink/60">
        Retour aux annonces
      </Link>
      <div className="relative mt-4 aspect-[16/8] overflow-hidden rounded-3xl bg-ink">
        <Image src={property.photo} alt="" fill priority sizes="100vw" className="object-cover" />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gold">
            {property.neighborhood} · {dealLabel(property.deal)}
          </p>
          <h1 className="mt-2 font-serif text-5xl">{property.title}</h1>
          <p className="mt-3 text-ink/70">
            {property.address}, Kinshasa
          </p>
          <p className="mt-6 max-w-2xl leading-7">{property.description}</p>
          <PropertyActions property={property} />
        </div>
        <aside className="h-fit rounded-3xl bg-ink p-6 text-ivory">
          <p className="font-serif text-3xl">{formatMoney(property.price, property.deal)}</p>
          <ul className="mt-6 space-y-2 text-sm text-ivory/80">
            <li>{property.area} m²</li>
            <li>
              {property.beds} chambre{property.beds > 1 ? "s" : ""}
            </li>
            <li>
              {property.baths} salle{property.baths > 1 ? "s" : ""} d’eau
            </li>
          </ul>
        </aside>
      </div>
      <VirtualTour property={property} />
    </article>
  );
}
