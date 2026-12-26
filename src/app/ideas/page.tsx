import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { IdeasGrid } from "@/components/IdeasGrid";
import { IDEAS } from "@/data/ideas";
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
        fineText={`Internal product lookbook — ${IDEAS.length} Longer Ray5 10W keepsake concepts. Every one of them is on sale in the shop.`}
      />
    </>
  );
}

