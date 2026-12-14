import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";
import { SPECIES, getSpecies } from "@/data/species";

export function generateStaticParams() {
  return SPECIES.map((s) => ({ species: s.key }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ species: string }>;
}): Promise<Metadata> {
  const { species } = await params;
  const meta = getSpecies(species);
  if (!meta) return {};
  return {
    title: `Memorial keepsakes for ${meta.label.toLowerCase()}`,
    description: `${meta.intro} Hand-engraved in Schaumburg, Illinois, with a free proof before anything is cut.`,
  };
}

export default async function SpeciesPage({
  params,
}: {
  params: Promise<{ species: string }>;
}) {
  const { species } = await params;
  const meta = getSpecies(species);
  if (!meta) notFound();

  return (
    <>
      <SiteHeader />
      <main id="main">
        <Suspense fallback={null}>
          <ShopCatalogClient species={meta.key} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
