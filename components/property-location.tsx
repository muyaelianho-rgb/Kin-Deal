export function PropertyLocation({
  address,
  commune,
  quartier,
  lat,
  lng,
}: {
  address: string;
  commune: string;
  quartier: string;
  lat: number;
  lng: number;
}) {
  const delta = 0.012;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lng}`;
  const open = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;

  return (
    <section className="mt-14">
      <p className="text-xs uppercase tracking-[0.18em] text-gold">Localisation</p>
      <h2 className="mt-2 font-serif text-4xl">Adresse du bien</h2>
      <p className="mt-3 max-w-2xl text-ink/75">
        {address}
        <span className="mx-2 text-ink/30">·</span>
        {quartier}, {commune}, Kinshasa
      </p>
      <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-paper">
        <iframe title={`Carte de ${address}`} src={embed} className="h-80 w-full border-0" loading="lazy" />
      </div>
      <a href={open} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm underline decoration-gold underline-offset-4">
        Ouvrir la carte
      </a>
    </section>
  );
}
