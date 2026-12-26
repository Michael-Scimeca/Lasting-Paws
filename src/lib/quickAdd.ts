import type { NewCartItem } from "@/components/CartProvider";
import type { CatalogProduct } from "@/data/catalog";
import { priceItem } from "@/lib/pricing";
import type { PublicSettings } from "@/lib/publicSettings";

/**
 * A bag line for "Add to bag" on a card, before anything is personalised.
 * Priced the same way as the product page and the order itself.
 */
export function quickAddLine(
  product: CatalogProduct,
  settings: Pick<PublicSettings, "productOverrides">,
  addonIds: string[] = [],
): NewCartItem | null {
  const priced = priceItem(
    { productSlug: product.slug, variantId: product.variants[0]?.id, addons: addonIds.map((id) => ({ id })) },
    settings,
  );
  if (!priced) return null;
  return {
    productSlug: product.slug,
    productName: product.name,
    image: product.image,
    variantId: priced.variant.id,
    variantLabel: priced.variant.label,
    unitPrice: priced.unitPrice,
    quantity: 1,
    addons: priced.addons,
    personalization: { petName: "", dates: "", engravingNote: "" },
  };
}
