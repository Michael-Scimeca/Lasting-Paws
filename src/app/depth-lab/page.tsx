import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DepthLabClient } from "@/components/DepthLabClient";

export const metadata: Metadata = {
  title: "Depth & Shadow Lab — Lasting Paws",
  description: "Explore 8 tactile depth, shadow, recessed-wood, and lighting systems on a live Lasting Paws preview.",
  robots: { index: false, follow: false },
};

export default function DepthLabPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <DepthLabClient />
      </main>
      <SiteFooter />
    </>
  );
}

