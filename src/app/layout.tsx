import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Open_Sans, Permanent_Marker } from "next/font/google";
import "./globals.css";
import { PawTransitionProvider } from "@/components/PawTransitionProvider";
import { ElasticSideNav } from "@/components/ElasticSideNav";
import { ColorStudio } from "@/components/ColorStudio";
import { SessionProvider } from "@/components/SessionProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import { getSession } from "@/lib/account/store";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-open-sans",
  display: "swap",
});

const permanentMarker = Permanent_Marker({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-permanent-marker",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1F2321",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://lastingpaws.example"),
  title: {
    default: "Lasting Paws — Hand-engraved pet memorial keepsakes",
    template: "%s — Lasting Paws",
  },
  description:
    "Laser-engraved memorial boxes, collar holders, paw print frames and plaques for dogs and cats. Bring us the paw print and fur your vet gave you. Free referral cards for veterinary clinics.",
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Lasting Paws",
    locale: "en_US",
    title: "Lasting Paws — hand-engraved pet memorial keepsakes",
    description:
      "Somewhere to keep the paw print, the fur and the collar. Hand-engraved memorial keepsakes made in Schaumburg, Illinois. Free proof before anything is cut.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Lasting Paws — hand-engraved pet memorial keepsakes, Schaumburg, Illinois",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lasting Paws — hand-engraved pet memorial keepsakes",
    description:
      "Somewhere to keep the paw print, the fur and the collar. Hand-engraved memorial keepsakes made in Schaumburg, Illinois. Free proof before anything is cut.",
    images: ["/og-image.png"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${openSans.variable} ${permanentMarker.variable}`}
    >
      <body translate="yes">
        <div className="site-wood-bg" aria-hidden="true" />
        <LanguageProvider>
          <SessionProvider session={session}>
            <CartProvider>
              <PawTransitionProvider>
                {children}
                <ElasticSideNav />
                <CartDrawer />
                <ColorStudio />
              </PawTransitionProvider>
            </CartProvider>
          </SessionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

