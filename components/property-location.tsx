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
    <section className="mt-12">
      <p className="text-sm text-ink/55">Localisation</p>
      <h2 className="mt-1 font-serif text-3xl">{visit ? "Adresse" : "Adresse du bien"}</h2>
      <p className="mt-3 max-w-2xl text-ink/75">
        {address}
        <span className="mx-2 text-ink/30">·</span>
        {quartier}, {commune}, Kinshasa
      </p>
      <a
        href={directions}
        target="_blank"
        rel="noreferrer"
        className="btn mt-5"
      >
        Itinéraire
      </a>
    </section>
  );
}
