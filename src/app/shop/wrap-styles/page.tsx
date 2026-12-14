import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WrapStylesGalleryClient } from "@/components/WrapStylesGalleryClient";

export const metadata: Metadata = {
  title: "38 Keepsake Wrapping Canvas Versions",
  description:
    "Compare 8 Workshop Reference 3x3 pre-creased sheet folds, 10 True Sheet Folds, and 20 additional interactive HTML5 Canvas packaging animations.",
  robots: { index: false, follow: false },
};

export default function WrapStylesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <WrapStylesGalleryClient />
      </main>
      <SiteFooter />
    </>
  );
}
