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
  const commercial = properties.filter(
    (property) => property.category === "hotel" || property.category === "bureau" || property.category === "restaurant",
  );

  return (
    <div>
      <section className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.22em] text-gold">Kinshasa</p>
          <h1 className="mt-4 max-w-xl font-serif text-5xl leading-[0.95] sm:text-6xl">
            Voyez-le.
            <br />
            Sécurisez-le.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-ink/75">
            Logements, terrains, hôtels, bureaux et restaurants. Visites et gestion locative, depuis le navigateur.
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
        <Reveal className="flex items-end justify-between">
          <h2 className="font-serif text-4xl">Biens choisis</h2>
          <Link href="/annonces" className="text-sm text-ink/60">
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
        <Reveal className="flex items-end justify-between">
          <h2 className="font-serif text-4xl">Hôtels, bureaux et restaurants</h2>
          <Link href="/annonces" className="text-sm text-ink/60">
            Voir les annonces
          </Link>
        </Reveal>
        <Stagger className="mt-8 grid gap-10 md:grid-cols-3">
          {commercial.map((property) => (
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
              Hôtels, restaurants, bureaux, logements et terrains, par commune, quartier et proximité.
            </p>
          </article>
        </StaggerItem>
        <StaggerItem>
          <article className="h-full rounded-3xl border border-line bg-paper p-6">
            <h2 className="font-serif text-3xl">Visite</h2>
            <p className="mt-3 text-sm leading-6 text-ink/70">Traversez les pièces avant de vous déplacer.</p>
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
            <p className="mt-3 text-sm leading-6 text-ink/70">Les propriétaires déposent une annonce avec l’adresse du bien.</p>
          </Link>
        </StaggerItem>
      </Stagger>
    </div>
  );
}
