export function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-ink/70 sm:flex-row sm:items-end sm:justify-between">
        <p>Kin Deal</p>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/soclex-lab.svg" alt="SocleX Lab" className="h-8 w-auto" />
          <p>Un socle technologique pour des projets sans frontières.</p>
        </div>
      </div>
    </footer>
  );
}
