import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { CATALOG_PRODUCTS, getProductBySlug, getRelatedProducts, type CatalogProduct } from "@/data/catalog";
import { getAdminSettings } from "@/lib/admin/store";
import { finishKind, handlingDays, listingsFor, TRANSIT_DAYS, type Listing } from "@/lib/listings";
import { isProductAvailable, priceText } from "@/lib/pricing";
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
 * never disagree with the page. Every size and finish is listed with its own
 * price and address. No rating or review fields: nothing has been reviewed
 * yet, and inventing them is exactly what gets rich results revoked.
 */
function buildSchemas(product: CatalogProduct, settings: PublicSettings) {
  const url = absoluteUrl(`/shop/${product.slug}`);
  const listings = listingsFor(product, settings);
  const kind = finishKind(product);
  const [handlingMin, handlingMax] = handlingDays(settings);
  const days = (minValue: number, maxValue: number) => ({
    "@type": "QuantitativeValue",
    minValue,
    maxValue,
    unitCode: "DAY",
  });

  const shared = {
    description: product.description,
    image: [absoluteUrl(product.image)],
    brand: { "@type": "Brand", name: BUSINESS_NAME },
    category: "Pet memorial keepsakes",
  };
  const variant = (l: Listing) => ({
    "@type": "Product",
    ...shared,
    name: l.title,
    sku: l.id,
    url: l.url,
    size: l.size,
    material: kind === "material" && l.finish ? l.finish : product.materials,
    ...(kind === "color" && l.finish ? { color: l.finish } : {}),
    offers: {
      "@type": "Offer",
      url: l.url,
      priceCurrency: "USD",
      price: l.price.toFixed(2),
      availability: l.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#business` },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: l.shippingPrice.toFixed(2), currency: "USD" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: days(handlingMin, handlingMax),
          transitTime: days(...TRANSIT_DAYS),
        },
      },
      // Personalized, so no change-of-mind returns once it is made. The page
      // itself explains refunds before the proof, and free remakes.
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "US",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
        merchantReturnLink: absoluteUrl("/refunds"),
      },
    },
  });

  const productSchema =
    listings.length > 1
      ? {
          "@context": "https://schema.org",
          "@type": "ProductGroup",
          ...shared,
          name: product.name,
          productGroupID: product.slug,
          url,
          variesBy: [
            ...(new Set(listings.map((l) => l.size)).size > 1 ? ["https://schema.org/size"] : []),
            ...(new Set(listings.map((l) => l.finish)).size > 1 ? [`https://schema.org/${kind}`] : []),
          ],
          hasVariant: listings.map(variant),
        }
      : { "@context": "https://schema.org", ...variant(listings[0]) };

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

