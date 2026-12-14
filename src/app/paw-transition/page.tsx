import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawTransitionLab } from "@/components/PawTransitionLab";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Paw Swipe Transition Studio",
  description:
    "Interactive studio with 10 paw-push page transition examples and full live controls for paw size, angle, old-page slide-right, and pre-loaded new-page slide-over.",
  robots: { index: false, follow: false },
};

export default async function PawTransitionPage() {
  await requireAdmin("/paw-transition");
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PawTransitionLab />
      </main>
      <SiteFooter />
    </>
  );
}
