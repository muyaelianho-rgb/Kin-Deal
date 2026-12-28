import Image from "next/image";
import Link from "next/link";
import { HomeSearch } from "@/components/home-search";
import { PropertyCard } from "@/components/property-card";
import { Reveal, Stagger, StaggerItem } from "@/components/reveal";
import { categoryLabel } from "@/lib/format";
import { categories, properties } from "@/lib/properties";

export default function HomePage() {
  const featured = properties.filter((property) =>
    property.category === "villa" || property.category === "appartement" || property.category === "maison",
  ).slice(0, 3);
  const offices = properties.filter((property) => property.category === "bureau");
  const visits = properties.filter((property) => property.category === "hotel" || property.category === "restaurant");

  return (
    <div>
      <section className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.22em] text-gold">Kinshasa</p>
          <h1 className="mt-3 max-w-sm font-serif text-[1.85rem] leading-[1.12] tracking-[-0.02em] sm:text-4xl">
            <span className="block">Voyez-le.</span>
            <span className="mt-1 block text-gold">Sécurisez-le.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-ink/75 sm:text-lg sm:leading-8">
            Logements, terrains et bureaux. Hôtels et restaurants à visiter, avec l’adresse et l’itinéraire.
          </p>
        </Reveal>
        <Reveal delay={0.12} className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-ink">
          <Image
            src="/photos/villa.jpg"
            alt="Villa éclairée au crépuscule, à Gombe"
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
          />
        </Reveal>
      </section>

      <Reveal delay={0.08} className="mt-10">
        <HomeSearch />
      </Reveal>

      <nav aria-label="Catégories" className="mt-6 flex flex-wrap gap-2">
        {categories.map((category) => (
          <Link
            key={category}
            href={`/annonces?categorie=${category}`}
            className="rounded-full border border-line bg-paper px-4 py-2 text-sm text-ink/80 hover:border-ink hover:text-ink"
          >
            {categoryLabel(category)}
          </Link>
        ))}
      </nav>

      <section className="mt-16">
        <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-serif text-3xl sm:text-4xl">Biens choisis</h2>
          <Link href="/annonces" className="shrink-0 text-sm text-ink/60">
            Toutes les annonces
          </Link>
        </Reveal>
        <Stagger className="mt-8 grid gap-10 md:grid-cols-3">
          {featured.map((property) => (
            <StaggerItem key={property.id}>
              <PropertyCard property={property} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="mt-16">
        <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-serif text-3xl sm:text-4xl">Bureaux</h2>
          <Link href="/annonces?categorie=bureau" className="shrink-0 text-sm text-ink/60">
            Voir les bureaux
          </Link>
        </Reveal>
        <Stagger className="mt-8 grid gap-10 md:grid-cols-3">
          {offices.map((property) => (
            <StaggerItem key={property.id}>
              <PropertyCard property={property} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="mt-16">
        <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-gold">Visite et itinéraire</p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl">Hôtels et restaurants</h2>
          </div>
          <Link href="/annonces?deal=visite" className="shrink-0 text-sm text-ink/60">
            Voir les visites
          </Link>
        </Reveal>
        <Stagger className="mt-8 grid gap-10 md:grid-cols-2">
          {visits.map((property) => (
            <StaggerItem key={property.id}>
              <PropertyCard property={property} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <Stagger className="mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StaggerItem>
          <article className="h-full rounded-3xl bg-ink p-6 text-ivory">
            <h2 className="font-serif text-3xl">Annonces</h2>
            <p className="mt-3 text-sm leading-6 text-ivory/75">
              Logements, terrains et bureaux, par commune, quartier et proximité.
            </p>
          </article>
        </StaggerItem>
        <StaggerItem>
          <article className="h-full rounded-3xl border border-line bg-paper p-6">
            <h2 className="font-serif text-3xl">Visite</h2>
            <p className="mt-3 text-sm leading-6 text-ink/70">
              Hôtels et restaurants se parcourent avant de partir, avec l’adresse et l’itinéraire.
            </p>
          </article>
        </StaggerItem>
        <StaggerItem>
          <article className="h-full rounded-3xl border border-line bg-paper p-6">
            <h2 className="font-serif text-3xl">Gestion</h2>
            <p className="mt-3 text-sm leading-6 text-ink/70">Échéance du loyer et demandes au bailleur, sur cet appareil.</p>
          </article>
        </StaggerItem>
        <StaggerItem>
          <Link href="/publier" className="block h-full rounded-3xl border border-line bg-paper p-6">
            <h2 className="font-serif text-3xl">Publier</h2>
            <p className="mt-3 text-sm leading-6 text-ink/70">
              Un bien se dépose avec son prix. Un hôtel ou un restaurant se publie pour la visite.
            </p>
          </Link>
        </StaggerItem>
      </Stagger>
    </div>
  );
}
