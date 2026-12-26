import { getAddonsForProduct, UNIVERSAL_ADDONS, type ProductAddon } from "@/data/addons";
import { CATALOG_PRODUCTS, getProductBySlug, type CatalogProduct, type ProductVariant } from "@/data/catalog";
import { CLINIC_DISCOUNT_PERCENT, findClinicByCode, normalizeClinicCode } from "@/data/clinics";
import {
  getRaisedLetterFinish,
  isRaisedLetteringIncluded,
  RAISED_LETTERING_PRICE,
  type RaisedLetterFinishId,
} from "@/data/lettering";
import { stateCode } from "@/data/usStates";
import type { ModularFrameConfig } from "@/components/ModularFrameBuilder";
import { calculateDeposit, type DepositBreakdown, type PaymentPlan } from "@/lib/deposit";
import { depositRate, type PublicSettings } from "@/lib/publicSettings";
import type { StudioConfig } from "@/lib/studioConfig";
import { rateOn } from "@/lib/taxRates";

/**
 * What an order costs. The only place that says so.
 *
 * The product page, the bag, checkout and the order endpoint all call this. It
 * used to be added up in the browser and sent along with the order, and the
 * server wrote down whatever number arrived.
 */

export const RAISED_ADDON_ID = "raised-3d-letters";

export const roundCents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** "$85", or "$87.50" when there are cents. */
export function formatMoney(n: number): string {
  const v = roundCents(n);
  return `$${Number.isInteger(v) ? v.toLocaleString("en-US") : v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Is any lettering on this piece cut from wood rather than burned? */
export function hasRaisedLettering(
  frame: ModularFrameConfig | undefined,
  studio: Pick<StudioConfig, "letteringStyle"> | undefined,
): boolean {
  if (frame) {
    // Lettering that is switched off is not cut, so it is not charged for.
    if (!frame.showText) return false;
    return (
      (frame.letteringStyle === "raised" && frame.showName !== false) ||
      (frame.subLetteringStyle === "raised" && frame.showSub !== false)
    );
  }
  return studio?.letteringStyle === "raised";
}

export interface PriceableItem {
  productSlug?: string;
  variantId?: string;
  addons?: { id: string }[];
  frameConfig?: ModularFrameConfig;
  studioConfig?: StudioConfig;
}

export interface PricedItem {
  product: CatalogProduct;
  variant: ProductVariant;
  addons: { id: string; label: string; price: number }[];
  unitPrice: number;
}

export function basePriceOf(product: CatalogProduct, settings: Pick<PublicSettings, "productOverrides">): number {
  return settings.productOverrides[product.slug]?.priceOverride ?? product.basePrice;
}

export function isProductAvailable(slug: string, settings: Pick<PublicSettings, "productOverrides">): boolean {
  return settings.productOverrides[slug]?.enabled !== false;
}

function pricesOf(product: CatalogProduct, settings: Pick<PublicSettings, "productOverrides">): number[] {
  const base = basePriceOf(product, settings);
  return product.variants.length > 0 ? product.variants.map((v) => base + v.priceDelta) : [base];
}

export function lowestPrice(product: CatalogProduct, settings: Pick<PublicSettings, "productOverrides">): number {
  return Math.min(...pricesOf(product, settings));
}

/**
 * "$48", or "from $48" when some options cost more. Worked out from what the
 * product page charges, so a card can't advertise a price nobody pays.
 */
export function priceText(
  product: CatalogProduct,
  settings: Pick<PublicSettings, "productOverrides">,
  addonsPrice = 0,
): string {
  const prices = pricesOf(product, settings);
  const low = Math.min(...prices);
  const text = formatMoney(low + addonsPrice);
  return Math.max(...prices) > low ? `from ${text}` : text;
}

/** The label on a product's card, or the workshop's own wording for it. */
export function badgeText(
  product: CatalogProduct,
  settings: Pick<PublicSettings, "productOverrides">,
): string | undefined {
  return settings.productOverrides[product.slug]?.badgeOverride ?? product.badge;
}

/** The cheapest and dearest way to buy anything that is on sale. */
export function priceRangeText(settings: Pick<PublicSettings, "productOverrides">): string {
  const prices = CATALOG_PRODUCTS.filter((p) => isProductAvailable(p.slug, settings)).flatMap((p) => pricesOf(p, settings));
  return `${formatMoney(Math.min(...prices))}–${formatMoney(Math.max(...prices))}`;
}

/** Add-ons worth offering with this variant: none it already includes. */
export function addonsForVariant(product: CatalogProduct, variant: ProductVariant | undefined): ProductAddon[] {
  return product.addons.filter((a) => {
    // The same thing sold as a size or wood above. Taking both paid twice.
    if (a.sameAsVariant) return false;
    if (a.id === "walnut-upgrade") return !/solid walnut|walnut cabinet/i.test(variant?.label ?? "");
    return true;
  });
}

export function priceItem(
  item: PriceableItem,
  settings: Pick<PublicSettings, "productOverrides">,
): PricedItem | null {
  const product = item.productSlug ? getProductBySlug(item.productSlug) : undefined;
  if (!product || product.variants.length === 0) return null;

  let variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
  const wanted = new Set((item.addons ?? []).map((a) => a.id));

  // "Upgrade to 8×10" and choosing the 8×10 are one purchase. The /order form
  // offers it as an add-on, so it is turned into the size it means.
  const specific = getAddonsForProduct(product.id === "the-keepsake-case" ? "case-8x10" : product.id);
  for (const a of specific) {
    if (!wanted.has(a.id) || !a.sameAsVariant) continue;
    const target = product.variants.find((v) => v.id === a.sameAsVariant![variant.id]);
    if (target) variant = target;
    wanted.delete(a.id);
  }

  const offered = [
    ...addonsForVariant(product, variant),
    ...UNIVERSAL_ADDONS.filter((u) => !specific.some((s) => s.id === u.id)),
  ];
  const addons = offered
    .filter((a) => wanted.has(a.id))
    .map((a) => ({ id: a.id, label: a.label, price: a.price }));

  if (hasRaisedLettering(item.frameConfig, item.studioConfig)) {
    const finish = (item.frameConfig?.raisedFinish ??
      item.studioConfig?.raisedFinish ??
      "walnut") as RaisedLetterFinishId;
    addons.push({
      id: RAISED_ADDON_ID,
      label: `Raised 3D Wood Letters (${getRaisedLetterFinish(finish).label})`,
      price: isRaisedLetteringIncluded(product.slug) ? 0 : RAISED_LETTERING_PRICE,
    });
  }

  const unitPrice = roundCents(
    basePriceOf(product, settings) + variant.priceDelta + addons.reduce((s, a) => s + a.price, 0),
  );
  return { product, variant, addons, unitPrice };
}

export type ShippingTier = "standard" | "express";

export interface QuoteInput {
  lines: { unitPrice: number; quantity: number }[];
  fulfillment: "ship" | "pickup";
  shippingTier: ShippingTier;
  state: string;
  clinicCode: string;
  paymentPlan: PaymentPlan;
  /** Tax rates change on a date, so a quote is for a day. */
  dateISO?: string;
}

export interface Quote {
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  discountLabel: string;
  fulfillment: "ship" | "pickup";
  shippingCost: number;
  shippingLabel: string;
  taxRate: number;
  taxAmount: number;
  total: number;
  deposit: DepositBreakdown;
}

/**
 * Does this clinic entry earn the discount?
 *
 * Any code a clinic could have printed counts, listed here or not, which is
 * how data/clinics.ts says referrals work. It has to look like something
 * though: a dash or a single letter is not a referral.
 */
export function clinicDiscount(raw: string): { percent: number; label: string } {
  const code = normalizeClinicCode(raw);
  if (code.length < 3) return { percent: 0, label: "" };
  const clinic = findClinicByCode(code);
  return {
    percent: CLINIC_DISCOUNT_PERCENT,
    label: `Clinic referral ${CLINIC_DISCOUNT_PERCENT}% (${clinic?.name ?? code})`,
  };
}

export function quoteOrder(input: QuoteInput, settings: PublicSettings): Quote {
  const subtotal = roundCents(input.lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0));
  const fulfillment = input.fulfillment === "pickup" && settings.localPickupEnabled ? "pickup" : "ship";

  const { percent, label } = clinicDiscount(input.clinicCode);
  const discountAmount = roundCents((subtotal * percent) / 100);

  let shippingCost = 0;
  let shippingLabel = `Local workshop pickup — ${settings.pickupLocation}`;
  if (fulfillment === "ship") {
    if (input.shippingTier === "express") {
      shippingCost = settings.expressShippingCost;
      shippingLabel = "USPS Priority Mail Express";
    } else if (subtotal >= settings.freeShippingThreshold) {
      shippingLabel = "Free USPS Priority Mail";
    } else {
      shippingCost = settings.standardShippingCost;
      shippingLabel = "USPS Priority Mail";
    }
  }

  // Illinois origin sourcing: the Schaumburg rate on anything collected here or
  // delivered in Illinois, nothing on parcels that leave the state. Shipping is
  // stated separately and is not taxed. See lib/tax.ts for the citations.
  const destination = stateCode(input.state);
  const taxable = fulfillment === "pickup" || destination === "" || destination === "IL";
  const taxRate = taxable ? rateOn(input.dateISO ?? new Date().toISOString()).combined : 0;
  const taxAmount = roundCents(((subtotal - discountAmount) * taxRate) / 100);

  const total = roundCents(subtotal - discountAmount + shippingCost + taxAmount);
  return {
    subtotal,
    discountPercent: percent,
    discountAmount,
    discountLabel: label,
    fulfillment,
    shippingCost,
    shippingLabel,
    taxRate,
    taxAmount,
    total,
    deposit: calculateDeposit(total, input.paymentPlan, depositRate(settings)),
  };
}
