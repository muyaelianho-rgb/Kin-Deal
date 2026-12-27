export function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-ink/70 sm:flex-row sm:items-center sm:justify-between">
        <p>Kin Deal</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/soclex-lab.png" alt="SocleX Lab" className="h-12 w-auto max-w-full self-start object-contain" />
      </div>
    </footer>
  );
}
