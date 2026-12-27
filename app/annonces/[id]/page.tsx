import type { Metadata } from "next";
import Link from "next/link";
import { ListingArticle } from "@/components/listing-article";
import { getPublicListing } from "@/lib/listing-store";
import { getSeedProperty, properties } from "@/lib/properties";

export function generateStaticParams() {
  return properties.map((property) => ({ id: property.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const property = getSeedProperty(id) ?? (await getPublicListing(id).catch(() => null));
  return { title: property?.title ?? "Annonce" };
}

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = getSeedProperty(id) ?? (await getPublicListing(id));
  if (!property) {
    return (
      <div>
        <h1 className="font-serif text-5xl">Cette annonce n’est plus disponible.</h1>
        <Link href="/annonces" className="mt-6 inline-block text-sm underline decoration-gold underline-offset-4">
          Voir les annonces
        </Link>
      </div>
    );
  }
  return <ListingArticle property={property} />;
}
