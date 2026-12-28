export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink/15">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-serif text-xl">Kin Deal</p>
          <p className="mt-1 max-w-sm text-sm leading-6 text-ink/65">
            Annonces, visites et adresses à Kinshasa. Les notes restent sur votre compte.
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/soclex-lab.png" alt="SocleX Lab" className="h-11 w-auto max-w-full self-start object-contain" />
      </div>
    </footer>
  );
}
