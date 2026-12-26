import { CATALOG_PRODUCTS, type CatalogProduct, type ProductVariant } from "@/data/catalog";
import { daysIn, TRANSIT_MAX, TRANSIT_MIN } from "@/lib/leadTime";
import { basePriceOf, isProductAvailable, roundCents } from "@/lib/pricing";
import type { PublicSettings } from "@/lib/publicSettings";
import { absoluteUrl } from "@/lib/site";

/**
 * Every size and finish on sale, as search engines and shopping assistants
 * read them.
 *
 * The product pages' hidden labels and both product feeds are made from this,
 * so none of them can name a price the others don't.
 */
export interface Listing {
  id: string;
  title: string;
  /** Opens the product page with this option already chosen. */
  url: string;
  price: number;
  available: boolean;
  /** "8×10″", and "Solid American Walnut" where the option names a finish. */
  size: string;
  finish: string;
  shippingPrice: number;
}

const FINISH_IS_COLOUR = new Set(["collar-tag-keychain"]);

export const finishKind = (product: CatalogProduct) =>
  FINISH_IS_COLOUR.has(product.slug) ? ("color" as const) : ("material" as const);

export const variantPath = (product: CatalogProduct, variant: ProductVariant) =>
  `/shop/${product.slug}?option=${encodeURIComponent(variant.id)}`;

export function listingsFor(product: CatalogProduct, settings: PublicSettings): Listing[] {
  return product.variants.map((variant) => {
    const [size, ...rest] = variant.label.split("—").map((s) => s.trim());
    const price = roundCents(basePriceOf(product, settings) + variant.priceDelta);
    return {
      // Google takes 50 characters at most.
      id: `${product.slug}.${variant.id}`.slice(0, 50),
      title: `${product.name}, ${[size, ...rest].join(", ")}`,
      url: absoluteUrl(variantPath(product, variant)),
      price,
      available: isProductAvailable(product.slug, settings) && settings.acceptingOrders,
      size,
      finish: rest.join(", "),
      shippingPrice: price >= settings.freeShippingThreshold ? 0 : settings.standardShippingCost,
    };
  });
}

export const allListings = (settings: PublicSettings) =>
  CATALOG_PRODUCTS.map((product) => ({ product, listings: listingsFor(product, settings) }));

/** Business days from ordering to posting: the proof, then the making. */
export function handlingDays(settings: PublicSettings): [number, number] {
  const proof = daysIn(settings.proofTurnaround, [1, 1]);
  const making = daysIn(settings.productionTurnaround, [5, 7]);
  return [proof[0] + making[0], proof[1] + making[1]];
}

export const TRANSIT_DAYS: [number, number] = [TRANSIT_MIN, TRANSIT_MAX];

/** ChatGPT's feed takes JPEG and PNG only. scripts/make-feed-images.mjs makes these. */
export const feedImage = (product: CatalogProduct) =>
  absoluteUrl(
    product.image.endsWith(".webp")
      ? `/images/feed/${product.slug}.jpg`
      : product.image,
  );

export function feedDescription(product: CatalogProduct): string {
  return [
    product.description,
    `Materials: ${product.materials}`,
    `What we need from you: ${product.whatYouNeed.join(", ")}.`,
    "Personalized and made to order. You approve a free proof before anything is cut.",
  ].join(" ");
}
