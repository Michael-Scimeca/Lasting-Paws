import { CATALOG_PRODUCTS } from "@/data/catalog";
import type { AdminOrderItem } from "@/lib/admin/store";
import { resolveProductDimensions } from "@/lib/dimensions";

/**
 * An order line with its board size filled in.
 *
 * Only builder orders used to record how big the piece is, so everything else
 * reached the bench as an 8 × 10 whatever had been bought. The size is a fact
 * about the product and the option chosen, so it can still be looked up.
 */
export function withBoard(item: AdminOrderItem): AdminOrderItem {
  if (item.frameDimensions?.widthMm) return item;
  const product = CATALOG_PRODUCTS.find((p) => p.slug === item.productSlug);
  if (!product) return item;
  const variant =
    product.variants.find((v) => v.id === item.variantId) ??
    product.variants.find((v) => v.label === item.variantLabel) ??
    (product.variants.length === 1 ? product.variants[0] : undefined);
  // Several sizes and no telling which one was bought: say so, don't guess.
  if (!variant && product.variants.length > 1) return item;
  return {
    ...item,
    frameDimensions: resolveProductDimensions({
      productSlug: product.slug,
      variantSize: variant?.size,
      allVariantSizes: product.variants.map((v) => v.size),
      variantLabel: variant?.label,
      defaultSize: product.defaultSize,
      pawMeasurement: item.personalization?.pawMeasurement,
    }),
  };
}

/** Whether the laser has any work on this line at all. */
export function hasSomethingToCut(item: AdminOrderItem): boolean {
  const words = item.personalization;
  return Boolean(
    item.frameConfig || item.studioConfig || words?.petName || words?.dates || words?.engravingNote
  );
}
