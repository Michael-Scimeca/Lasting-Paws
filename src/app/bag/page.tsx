import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BagPageClient } from "@/components/BagPageClient";

export const metadata: Metadata = {
  title: "Your Bag",
  description: "Review your customized pet memorial keepsakes before checkout.",
};

export default function BagPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <BagPageClient />
      </main>
      <SiteFooter />
    </>
  );
}

