import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { CATALOG_PRODUCTS, getProductBySlug, getRelatedProducts } from "@/data/catalog";

export function generateStaticParams() {
  return CATALOG_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Keepsake not found" };
  return {
    title: `${product.name} (${product.priceDisplay})`,
    description: `${product.description} Materials: ${product.materials}`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getRelatedProducts(product.slug, 4);

  return (
    <>
      <SiteHeader />
      <main id="main">
        <Suspense fallback={null}>
          <ProductDetailClient product={product} related={related} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

