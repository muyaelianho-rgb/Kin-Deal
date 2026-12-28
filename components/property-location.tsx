export function PropertyLocation({
  address,
  commune,
  quartier,
  lat,
  lng,
  visit = false,
}: {
  address: string;
  commune: string;
  quartier: string;
  lat: number;
  lng: number;
  visit?: boolean;
}) {
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat}%2C${lng}`;

  return (
    <section className="mt-14">
      <p className="text-xs uppercase tracking-[0.18em] text-gold">Localisation</p>
      <h2 className="mt-2 font-serif text-4xl">{visit ? "Adresse" : "Adresse du bien"}</h2>
      <p className="mt-3 max-w-2xl text-ink/75">
        {address}
        <span className="mx-2 text-ink/30">·</span>
        {quartier}, {commune}, Kinshasa
      </p>
      <a
        href={directions}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm text-ivory"
      >
        Itinéraire
      </a>
    </section>
  );
}
