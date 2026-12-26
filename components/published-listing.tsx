"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ListingArticle } from "@/components/listing-article";
import { findListing, getPublishedListings, getPublishedServerSnapshot, subscribeListings } from "@/lib/listings";

export function PublishedListing({ id }: { id: string }) {
  useSyncExternalStore(subscribeListings, getPublishedListings, getPublishedServerSnapshot);
  const property = findListing(id);

  if (!property) {
    return (
      <div>
        <h1 className="font-serif text-5xl">Cette annonce n’est pas sur cet appareil.</h1>
        <Link href="/annonces" className="mt-6 inline-block text-sm underline decoration-gold underline-offset-4">
          Voir les annonces
        </Link>
      </div>
    );
  }

  return <ListingArticle property={property} />;
}
