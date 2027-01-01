import Image from "next/image";
import Link from "next/link";
import { PropertyCard } from "@/components/property-card";
import { Reveal, Stagger, StaggerItem } from "@/components/reveal";
import { neighborhoods, properties } from "@/lib/properties";

export default function HomePage() {
  const featured = properties.slice(0, 3);

  return (
    <div>
      <section className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr]">
        <Reveal>
          <p className="text-sm text-ink/55">Kinshasa, pour les particuliers</p>
          <h1 className="mt-4 max-w-lg font-serif text-5xl leading-[1.05] sm:text-6xl">Voyez-le. Sécurisez-le.</h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-ink/75">
            Parcourez une annonce, visitez les pièces, puis suivez le bail depuis votre compte.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/annonces" className="bg-ink px-5 py-2.5 text-sm text-ivory">
              Voir les annonces
            </Link>
            <Link href="/inscription" className="border-b border-ink py-2.5 text-sm">
              Créer un compte
            </Link>
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <figure>
            <div className="relative aspect-[4/3] overflow-hidden bg-ink">
              <Image
                src="/photos/villa.jpg"
                alt="Villa éclairée au crépuscule, à Gombe"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-sm text-ink/55">Villa à Gombe, en fin de journée.</figcaption>
          </figure>
        </Reveal>
      </section>

      <Reveal delay={0.08}>
        <form action="/annonces" className="mt-14 grid gap-4 border-y border-line py-6 md:grid-cols-[1fr_180px_180px_auto] md:items-end">
          <label className="block text-sm">
            <span className="mb-1 block text-ink/55">Recherche</span>
            <input name="q" placeholder="Palmiers, fleuve, Binza…" className="w-full border-b border-line bg-transparent py-2 outline-none focus:border-ink" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-ink/55">Transaction</span>
            <select name="deal" defaultValue="tous" className="w-full border-b border-line bg-transparent py-2">
              <option value="tous">Tout</option>
              <option value="location">Location</option>
              <option value="vente">Vente</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-ink/55">Quartier</span>
            <select name="quartier" defaultValue="" className="w-full border-b border-line bg-transparent py-2">
              <option value="">Tous</option>
              {neighborhoods.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="bg-ink px-5 py-2.5 text-sm text-ivory">
            Chercher
          </button>
        </form>
      </Reveal>

      <section className="mt-16">
        <Reveal className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-serif text-4xl">Biens choisis</h2>
          <Link href="/annonces" className="text-sm text-ink/75">
            Toutes les annonces
          </Link>
        </Reveal>
        <Stagger className="mt-8 grid gap-12 md:grid-cols-3">
          {featured.map((property) => (
            <StaggerItem key={property.id}>
              <PropertyCard property={property} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="mt-20 grid gap-10 border-t border-line pt-10 md:grid-cols-3">
        <div>
          <h2 className="font-serif text-3xl">Annonces</h2>
          <p className="mt-3 text-sm leading-6 text-ink/70">Ventes et locations à Gombe, Ngaliema et Limete, avec le prix affiché tel quel.</p>
        </div>
        <div>
          <h2 className="font-serif text-3xl">Visite</h2>
          <p className="mt-3 text-sm leading-6 text-ink/70">Traversez les pièces avant de vous déplacer, puis gardez la visite dans votre compte.</p>
        </div>
        <div>
          <h2 className="font-serif text-3xl">Gestion</h2>
          <p className="mt-3 text-sm leading-6 text-ink/70">Échéance du loyer et demandes au bailleur, une fois connecté.</p>
        </div>
      </section>
    </div>
  );
}
