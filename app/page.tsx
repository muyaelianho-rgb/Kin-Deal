import Image from "next/image";
import Link from "next/link";
import { PropertyCard } from "@/components/property-card";
import { Reveal, Stagger, StaggerItem } from "@/components/reveal";
import { neighborhoods, properties } from "@/lib/properties";

export default function HomePage() {
  const featured = properties.slice(0, 3);

  return (
    <div>
      <section className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.22em] text-gold">Kinshasa</p>
          <h1 className="mt-4 max-w-xl font-serif text-6xl leading-[0.95] sm:text-7xl">See it. Secure it.</h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-ink/75">
            Annonces, gestion locative et visites virtuelles pour les particuliers. L’application s’installe depuis le
            navigateur.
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

      <Reveal delay={0.08}>
      <form action="/annonces" className="mt-10 grid gap-3 rounded-3xl border border-line bg-paper p-4 md:grid-cols-[1fr_180px_180px_auto] md:items-end">
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Recherche</span>
          <input name="q" placeholder="Palmiers, fleuve, Binza…" className="w-full rounded-xl border border-line bg-ivory px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Transaction</span>
          <select name="deal" defaultValue="tous" className="w-full rounded-xl border border-line bg-ivory px-3 py-2">
            <option value="tous">Tout</option>
            <option value="location">Location</option>
            <option value="vente">Vente</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink/60">Quartier</span>
          <select name="quartier" defaultValue="" className="w-full rounded-xl border border-line bg-ivory px-3 py-2">
            <option value="">Tous</option>
            {neighborhoods.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="rounded-full bg-ink px-5 py-2.5 text-sm text-ivory">
          Voir les annonces
        </button>
      </form>
      </Reveal>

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

      <Stagger className="mt-20 grid gap-6 md:grid-cols-3">
        <StaggerItem>
          <article className="h-full rounded-3xl bg-ink p-6 text-ivory">
            <h2 className="font-serif text-3xl">Annonces</h2>
            <p className="mt-3 text-sm leading-6 text-ivory/75">Ventes et locations à Gombe, Ngaliema et Limete.</p>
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
      </Stagger>
    </div>
  );
}
