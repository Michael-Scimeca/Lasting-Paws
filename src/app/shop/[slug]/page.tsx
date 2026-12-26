import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { CATALOG_PRODUCTS, getProductBySlug, getRelatedProducts, type CatalogProduct } from "@/data/catalog";
import { getAdminSettings } from "@/lib/admin/store";
import { isProductAvailable, lowestPrice, priceText } from "@/lib/pricing";
import { toPublicSettings, type PublicSettings } from "@/lib/publicSettings";
import { absoluteUrl, BUSINESS_NAME, SITE_URL } from "@/lib/site";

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
  if (!product) return { title: "Keepsake not found", robots: { index: false, follow: true } };
  const price = priceText(product, toPublicSettings(await getAdminSettings()));
  const url = absoluteUrl(`/shop/${product.slug}`);
  const image = absoluteUrl(product.image);
  const description = `${product.description} Materials: ${product.materials}`;
  return {
    title: `${product.name} (${price})`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: `${product.name} — ${price}`,
      description: product.description,
      images: [{ url: image, alt: product.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — ${price}`,
      description: product.description,
      images: [image],
    },
  };
}

/**
 * Product + breadcrumb structured data, built from the catalog entry so it can
 * never disagree with the page. No rating or review fields: nothing has been
 * reviewed yet, and inventing them is exactly what gets rich results revoked.
 */
function buildSchemas(product: CatalogProduct, settings: PublicSettings) {
  const url = absoluteUrl(`/shop/${product.slug}`);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.id,
    description: product.description,
    image: [absoluteUrl(product.image)],
    material: product.materials,
    category: product.category,
    url,
    brand: { "@type": "Brand", name: BUSINESS_NAME },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "USD",
      price: lowestPrice(product, settings).toFixed(2),
      availability: isProductAvailable(product.slug, settings)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#business` },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Keepsakes", item: absoluteUrl("/shop") },
      { "@type": "ListItem", position: 3, name: product.name, item: url },
    ],
  };

  return [productSchema, breadcrumbSchema];
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const settings = toPublicSettings(await getAdminSettings());
  const related = getRelatedProducts(product.slug, CATALOG_PRODUCTS.length)
    .filter((p) => isProductAvailable(p.slug, settings))
    .slice(0, 4);

  return (
    <>
      {buildSchemas(product, settings).map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <SiteHeader />
      <main id="main">
        <Suspense fallback={null}>
          <ProductDetailClient key={product.slug} product={product} related={related} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

