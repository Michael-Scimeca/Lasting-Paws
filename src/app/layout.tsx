import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { connection } from "next/server";
import "./globals.css";
import { PawTransitionProvider } from "@/components/PawTransitionProvider";
import { ElasticSideNav } from "@/components/ElasticSideNav";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { SessionProvider } from "@/components/SessionProvider";
import { StoreSettingsProvider } from "@/components/StoreSettingsProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import { getSession } from "@/lib/account/store";
import { getAdminSettings } from "@/lib/admin/store";
import { toPublicSettings } from "@/lib/publicSettings";
import { DevColorStudioLoader } from "@/components/DevColorStudioLoader";
import { IS_PLACEHOLDER_DOMAIN, SITE_URL } from "@/lib/site";

const barlowCondensed = localFont({
  src: [
    { path: "../../fonts/web/barlow-condensed-700.woff2", weight: "700", style: "normal" },
    { path: "../../fonts/web/barlow-condensed-800.woff2", weight: "800", style: "normal" },
    { path: "../../fonts/web/barlow-condensed-900.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const openSans = localFont({
  src: "../../fonts/web/open-sans-400-700.woff2",
  weight: "400 700",
  variable: "--font-open-sans",
  display: "swap",
});

const permanentMarker = localFont({
  src: "../../fonts/web/permanent-marker-400.woff2",
  weight: "400",
  variable: "--font-permanent-marker",
  display: "swap",
  preload: false,
});

const ebGaramond = localFont({
  src: "../../fonts/web/eb-garamond-500-700.woff2",
  weight: "500 700",
  variable: "--font-eb-garamond",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const playfairDisplay = localFont({
  src: "../../fonts/web/playfair-display-500-700.woff2",
  weight: "500 700",
  variable: "--font-playfair-display",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const libreBaskerville = localFont({
  src: [
    { path: "../../fonts/web/libre-baskerville-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/web/libre-baskerville-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-libre-baskerville",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const cinzel = localFont({
  src: "../../fonts/web/cinzel-500-700.woff2",
  weight: "500 700",
  variable: "--font-cinzel",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const montserrat = localFont({
  src: "../../fonts/web/montserrat-500-700.woff2",
  weight: "500 700",
  variable: "--font-montserrat",
  display: "swap",
  preload: false,
});

const josefinSans = localFont({
  src: "../../fonts/web/josefin-sans-400-700.woff2",
  weight: "400 700",
  variable: "--font-josefin-sans",
  display: "swap",
  preload: false,
});

const cormorantGaramond = localFont({
  src: "../../fonts/web/cormorant-garamond-500-700.woff2",
  weight: "500 700",
  variable: "--font-cormorant-garamond",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const lora = localFont({
  src: "../../fonts/web/lora-500-700.woff2",
  weight: "500 700",
  variable: "--font-lora",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const merriweather = localFont({
  src: "../../fonts/web/merriweather-400-700.woff2",
  weight: "400 700",
  variable: "--font-merriweather",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const bodoniModa = localFont({
  src: "../../fonts/web/bodoni-moda-500-700.woff2",
  weight: "500 700",
  variable: "--font-bodoni-moda",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const raleway = localFont({
  src: "../../fonts/web/raleway-500-700.woff2",
  weight: "500 700",
  variable: "--font-raleway",
  display: "swap",
  preload: false,
});

const poppins = localFont({
  src: [
    { path: "../../fonts/web/poppins-500.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/web/poppins-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/web/poppins-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
  preload: false,
});

const oswald = localFont({
  src: "../../fonts/web/oswald-500-700.woff2",
  weight: "500 700",
  variable: "--font-oswald",
  display: "swap",
  preload: false,
});

const quicksand = localFont({
  src: "../../fonts/web/quicksand-500-700.woff2",
  weight: "500 700",
  variable: "--font-quicksand",
  display: "swap",
  preload: false,
});

const greatVibes = localFont({
  src: "../../fonts/web/great-vibes-400.woff2",
  weight: "400",
  variable: "--font-great-vibes",
  display: "swap",
  preload: false,
});

const dancingScript = localFont({
  src: "../../fonts/web/dancing-script-600-700.woff2",
  weight: "600 700",
  variable: "--font-dancing-script",
  display: "swap",
  preload: false,
});

const alexBrush = localFont({
  src: "../../fonts/web/alex-brush-400.woff2",
  weight: "400",
  variable: "--font-alex-brush",
  display: "swap",
  preload: false,
});

const allura = localFont({
  src: "../../fonts/web/allura-400.woff2",
  weight: "400",
  variable: "--font-allura",
  display: "swap",
  preload: false,
});

const pacifico = localFont({
  src: "../../fonts/web/pacifico-400.woff2",
  weight: "400",
  variable: "--font-pacifico",
  display: "swap",
  preload: false,
});

const sacramento = localFont({
  src: "../../fonts/web/sacramento-400.woff2",
  weight: "400",
  variable: "--font-sacramento",
  display: "swap",
  preload: false,
});

const parisienne = localFont({
  src: "../../fonts/web/parisienne-400.woff2",
  weight: "400",
  variable: "--font-parisienne",
  display: "swap",
  preload: false,
});

const caveat = localFont({
  src: "../../fonts/web/caveat-600-700.woff2",
  weight: "600 700",
  variable: "--font-caveat",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#1F2321",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Relative canonical: Next resolves "./" per route, so every page gets a
  // self-referencing canonical without each one having to declare it.
  alternates: {
    canonical: "./",
  },
  robots: IS_PLACEHOLDER_DOMAIN
    ? { index: false, follow: false }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      },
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
  // Read on every request: a price or a pause changed in the admin has to show
  // on the next page a customer opens, not the next time the site is built.
  await connection();
  const [session, settings] = await Promise.all([
    getSession(),
    getAdminSettings().then(toPublicSettings),
  ]);

  const devPrePaintScript = `(function(){try{var r=document.documentElement.style;var rs=localStorage.getItem("lp_engraved_swirl_v1");if(rs){var s=JSON.parse(rs);if(typeof s.opacity==="number")r.setProperty("--engraved-swirl-opacity",(s.opacity/100).toFixed(2));if(typeof s.width==="number")r.setProperty("--engraved-swirl-width",s.width+"px");if(typeof s.top==="number")r.setProperty("--engraved-swirl-top",s.top+"px");if(typeof s.left==="number")r.setProperty("--engraved-swirl-left",s.left+"px");}var rw=localStorage.getItem("lp_wood_bg_pattern_v1");if(rw){var w=JSON.parse(rw);if(typeof w.visible==="boolean")r.setProperty("--wood-bg-display",w.visible?"block":"none");if(w.color)r.setProperty("--wood-bg-color",w.color);if(typeof w.opacity==="number")r.setProperty("--wood-bg-opacity",(w.opacity/100).toFixed(2));if(w.repeat)r.setProperty("--wood-bg-repeat",w.repeat);if(typeof w.fixed==="boolean")r.setProperty("--wood-bg-pos",w.fixed?"fixed":"absolute");if(w.sizeMode==="px"&&typeof w.sizePx==="number")r.setProperty("--wood-bg-size",w.sizePx+"px auto");else if(w.sizeMode==="100%")r.setProperty("--wood-bg-size","100% auto");else if(w.sizeMode)r.setProperty("--wood-bg-size",w.sizeMode);}}catch(e){}})();`;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${barlowCondensed.variable} ${openSans.variable} ${permanentMarker.variable} ${ebGaramond.variable} ${playfairDisplay.variable} ${libreBaskerville.variable} ${cinzel.variable} ${montserrat.variable} ${josefinSans.variable} ${cormorantGaramond.variable} ${lora.variable} ${merriweather.variable} ${bodoniModa.variable} ${raleway.variable} ${poppins.variable} ${oswald.variable} ${quicksand.variable} ${greatVibes.variable} ${dancingScript.variable} ${alexBrush.variable} ${allura.variable} ${pacifico.variable} ${sacramento.variable} ${parisienne.variable} ${caveat.variable}`}
    >
      {process.env.NODE_ENV === "development" && (
        <head>
          <script dangerouslySetInnerHTML={{ __html: devPrePaintScript }} />
        </head>
      )}
      <body translate="yes">
        <a className="skip-link" href="#main">
          Skip to the main content
        </a>
        <div className="site-wood-bg" aria-hidden="true" />
        <div className="site-engraved-lines" aria-hidden="true" />
        <LanguageProvider>
          <SessionProvider session={session}>
            <StoreSettingsProvider initial={settings}>
              <CartProvider>
                <PawTransitionProvider>
                  <AnnouncementBar />
                  {children}
                  <ElasticSideNav />
                  <CartDrawer />
                  {process.env.NODE_ENV === "development" && <DevColorStudioLoader />}
                </PawTransitionProvider>
              </CartProvider>
            </StoreSettingsProvider>
          </SessionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

