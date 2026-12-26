import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { IdeasGrid } from "@/components/IdeasGrid";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Ray5 10W Product Ideas Lookbook",
  robots: { index: false, follow: false },
};

export default async function IdeasPage() {
  await requireAdmin("/ideas");
  return (
    <>
      <SiteHeader
        wrapClass="wrap wrap-ideas"
        metaLabel="Internal lookbook · LONGER Ray5 10W"
      />
      <main id="main">
        <IdeasGrid />
      </main>
      <SiteFooter
        wrapClass="wrap wrap-ideas"
        fineText="Internal product lookbook — 24 Longer Ray5 10W keepsake concepts. Pick any favorites to promote onto the main storefront."
      />
    </>
  );
}

