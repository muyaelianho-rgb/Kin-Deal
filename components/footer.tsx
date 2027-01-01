import Link from "next/link";

const links = [
  { href: "/annonces", label: "Annonces" },
  { href: "/visites", label: "Visites" },
  { href: "/gestion", label: "Gestion" },
  { href: "/publier", label: "Publier" },
  { href: "/compte", label: "Compte" },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink/15">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-serif text-xl">Kin Deal</p>
          <p className="mt-1 max-w-sm text-sm leading-6 text-ink/65">
            Annonces, visites et adresses à Kinshasa. Les notes restent sur votre compte.
          </p>
          <nav aria-label="Pied de page" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink/70">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-ink hover:underline hover:decoration-gold hover:underline-offset-4">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/soclex-lab.png" alt="SocleX Lab" className="h-7 w-auto max-w-full self-start object-contain" />
      </div>
    </footer>
  );
}
