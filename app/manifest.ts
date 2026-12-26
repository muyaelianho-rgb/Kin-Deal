import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kin Deal",
    short_name: "Kin Deal",
    description: "Voyez-le. Sécurisez-le.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F6F3EE",
    theme_color: "#0D213C",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
