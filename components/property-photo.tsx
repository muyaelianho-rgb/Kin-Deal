import Image from "next/image";

export function PropertyPhoto({
  src,
  alt,
  sizes,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (src.startsWith("data:")) {
    return (
      // Les photos publiées restent sur l’appareil, en data URL.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={`absolute inset-0 h-full w-full object-cover ${className ?? ""}`} />
    );
  }

  return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className={className} />;
}
