import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h1 className="font-serif text-5xl">Cette page n’existe pas.</h1>
      <Link href="/annonces" className="mt-6 inline-block text-sm underline decoration-gold underline-offset-4">
        Voir les annonces
      </Link>
    </div>
  );
}
