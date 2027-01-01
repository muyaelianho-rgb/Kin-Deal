import Image from "next/image";
import Link from "next/link";
import { HomeSearch } from "@/components/home-search";
import { PropertyCard } from "@/components/property-card";
import { categoryLabel } from "@/lib/format";
import { categories, properties } from "@/lib/properties";

export default function HomePage() {
  const featured = properties.filter((property) =>
    property.category === "villa" || property.category === "appartement" || property.category === "maison",
  ).slice(0, 3);
  const lead = featured[0];
  const beside = featured.slice(1);
  const offices = properties.filter((property) => property.category === "bureau");
  const visits = properties.filter((property) => property.category === "hotel" || property.category === "restaurant");

  return (
    <div>
      <section className="grid items-end gap-8 border-b border-ink/15 pb-10 lg:grid-cols-[0.86fr_1.14fr]">
        <div>
          <p className="text-sm text-ink/55">Kinshasa, pour les particuliers</p>
          <h1 className="mt-3 max-w-sm font-serif text-[2rem] leading-[1.05] tracking-[-0.03em] sm:text-[2.45rem]">
            Voyez-le.
            <br />
            Sécurisez-le.
          </h1>
          <span className="mt-4 block h-px w-14 bg-gold" aria-hidden="true" />
          <p className="mt-4 max-w-sm text-[1.05rem] leading-7 text-ink/75">
            Des logements et des bureaux à voir avant de se déplacer. Les hôtels et les restaurants se visitent, avec l’adresse et le chemin.
          </p>
        </div>
        <figure>
          <div className="relative aspect-[5/4] overflow-hidden bg-ink sm:aspect-[4/3]">
            <Image
              src="/photos/villa.jpg"
              alt="Villa éclairée au crépuscule, à Gombe"
              fill
              priority
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 text-sm text-ink/55">Gombe, en fin de journée.</figcaption>
        </figure>
      </section>

      <div className="mt-8">
        <HomeSearch />
      </div>

      <nav aria-label="Catégories" className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink/70">
        {categories.map((category) => (
          <Link key={category} href={`/annonces?categorie=${category}`} className="hover:text-ink hover:underline hover:decoration-gold hover:underline-offset-4">
            {categoryLabel(category)}
          </Link>
        ))}
      </nav>

      <section className="mt-14">
        <div className="flex flex-col gap-2 border-b border-ink/15 pb-3 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-serif text-[1.85rem]">À voir en ce moment</h2>
          <Link href="/annonces" className="text-sm text-ink/60 underline decoration-gold underline-offset-4">
            Toutes les annonces
          </Link>
        </div>
        {lead ? (
          <div className="mt-7 grid gap-8 lg:grid-cols-[1.35fr_0.75fr]">
            <PropertyCard property={lead} featured />
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
              {beside.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="mt-14">
        <div className="flex items-baseline justify-between gap-4 border-b border-ink/15 pb-3">
          <h2 className="font-serif text-[1.85rem]">Bureaux</h2>
          <Link href="/annonces?categorie=bureau" className="text-sm text-ink/60 underline decoration-gold underline-offset-4">
            Voir les bureaux
          </Link>
        </div>
        <div className="mt-2">
          {offices.map((property) => (
            <PropertyCard key={property.id} property={property} layout="row" />
          ))}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex flex-col gap-2 border-b border-ink/15 pb-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-[1.85rem]">Hôtels et restaurants</h2>
            <p className="mt-1 text-sm text-ink/60">Visite des lieux, puis l’itinéraire jusqu’à l’adresse.</p>
          </div>
          <Link href="/annonces?deal=visite" className="text-sm text-ink/60 underline decoration-gold underline-offset-4">
            Voir les visites
          </Link>
        </div>
        <div className="mt-2">
          {visits.map((property) => (
            <PropertyCard key={property.id} property={property} layout="row" />
          ))}
        </div>
      </section>

      <section className="mt-14 border-t border-ink/15 pt-6">
        <p className="max-w-2xl text-[1.05rem] leading-7 text-ink/75">
          Une visite se garde sur le compte. Un loyer se suit dans Gestion, avec l’échéance et les demandes au bailleur.
          Un propriétaire publie depuis{" "}
          <Link href="/publier" className="underline decoration-gold underline-offset-4">
            Publier
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
