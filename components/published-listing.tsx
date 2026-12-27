"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ListingArticle } from "@/components/listing-article";
import type { Property } from "@/lib/types";

export function PublishedListing({ id }: { id: string }) {
  const [property, setProperty] = useState<Property | null | undefined>(undefined);

  useEffect(() => {
    void fetch(`/api/listings/${id}`, { cache: "no-store" }).then(async (response) => {
      if (!response.ok) {
        setProperty(null);
        return;
      }
      const body = (await response.json()) as { listing?: Property };
      setProperty(body.listing ?? null);
    });
  }, [id]);

  if (property === undefined) return <p className="text-ink/70">Chargement de l’annonce…</p>;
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
