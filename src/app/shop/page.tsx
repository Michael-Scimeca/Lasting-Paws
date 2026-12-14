import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const metadata: Metadata = {
  title: "Shop Hand-Engraved Pet Keepsakes",
  description:
    "Browse handcrafted wooden shadow boxes, fur keepsake boxes, collar holders, slate plaques, and memorial ornaments made in Schaumburg, Illinois. Free proof before anything is cut.",
};

export default function ShopPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Suspense fallback={null}>
          <ShopCatalogClient />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

