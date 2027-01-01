import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { headerOrigin } from "@/lib/site-url";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MotionProvider } from "@/components/motion-provider";
import { PageTransition } from "@/components/page-transition";
import { ServiceWorker } from "@/components/service-worker";
import { StoreHydrate } from "@/components/store-hydrate";
import "./globals.css";

const source = Source_Sans_3({ subsets: ["latin"], variable: "--font-source" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(headerOrigin(await headers())),
    title: {
      default: "Kin Deal",
      template: "%s · Kin Deal",
    },
    description: "Voyez-le. Sécurisez-le. Logements et bureaux à Kinshasa. Hôtels et restaurants en visite, avec l’itinéraire.",
    applicationName: "Kin Deal",
    openGraph: {
      title: "Kin Deal",
      description: "Voyez-le. Sécurisez-le. Logements et bureaux à Kinshasa. Hôtels et restaurants en visite, avec l’itinéraire.",
      images: [{ url: "/og.jpg", width: 1200, height: 630, type: "image/jpeg" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Kin Deal",
      images: ["/og.jpg"],
    },
    appleWebApp: {
      capable: true,
      title: "Kin Deal",
      statusBarStyle: "black-translucent",
    },
    icons: {
      icon: [
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: "/icons/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0D213C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${source.variable} ${fraunces.variable}`}>
      <body>
        <MotionProvider>
          <ServiceWorker />
          <StoreHydrate />
          <Header />
          <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
