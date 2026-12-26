import type { Metadata } from "next";
import { ListingArticle } from "@/components/listing-article";
import { PublishedListing } from "@/components/published-listing";
import { getSeedProperty, properties } from "@/lib/properties";

export function generateStaticParams() {
  return properties.map((property) => ({ id: property.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const property = getSeedProperty(id);
  return { title: property?.title ?? "Annonce" };
}

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = getSeedProperty(id);
  if (!property) return <PublishedListing id={id} />;
  return <ListingArticle property={property} />;
}
