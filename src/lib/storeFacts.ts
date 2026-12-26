import { approvalToDoor, transitText } from "@/lib/leadTime";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { formatMoney, isProductAvailable, lowestPrice } from "@/lib/pricing";
import { depositRate, type PublicSettings } from "@/lib/publicSettings";

/**
 * The facts a customer reads in more than one place, from the store settings.
 *
 * Delivery times, the shipping price and the deposit used to be typed into
 * each page. They had drifted: free shipping started at $60 on one page and
 * $75 on another, and engraving took two days or seven depending on where you
 * looked. Text now says {{production}} and the settings fill it in.
 */
export function storeFacts(s: PublicSettings) {
  const rate = depositRate(s);
  const share = `${s.depositPercent}%`;
  const proof = s.proofTurnaround.trim().replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
  const standard = formatMoney(s.standardShippingCost);
  const free =
    s.standardShippingCost > 0 && s.freeShippingThreshold > 0
      ? ` Priority Mail is free on orders of ${formatMoney(s.freeShippingThreshold)} or more.`
      : "";
  const priorityIsFree = s.standardShippingCost === 0 || s.freeShippingThreshold === 0;

  return {
    proof,
    production: s.productionTurnaround.trim(),
    turnaround: `Free proof ${proof} · Ships in ${s.productionTurnaround.trim()} after approval`,
    transit: transitText(),
    approvalToDoor: approvalToDoor(s),
    email: s.workshopEmail,
    pickupLocation: s.pickupLocation,

    shippingCosts:
      `Shipping within the United States is ${priorityIsFree ? "free" : standard} by USPS Priority Mail, ` +
      `or ${formatMoney(s.expressShippingCost)} by Priority Mail Express.${free}`,
    pickup: s.localPickupEnabled
      ? "If you are in the northwest suburbs you are welcome to collect your piece instead of paying for shipping. We will arrange a time by email."
      : "Local pickup is not available at the moment.",

    /** The two cheapest things on sale, for anyone who asks what costs least. */
    smallest: `${CATALOG_PRODUCTS.filter((p) => isProductAvailable(p.slug, s))
      .sort((a, b) => lowestPrice(a, s) - lowestPrice(b, s))
      .slice(0, 2)
      .map((p) => `the ${p.name} (${formatMoney(lowestPrice(p, s))})`)
      .join(" and ")
      .replace(/^t/, "T")} are the least expensive pieces we make.`,

    /** One line for a label. */
    depositTag: rate === 0 ? "Nothing due yet" : rate >= 1 ? "Fully refundable until you approve" : `${share} deposit holds your spot`,
    /** One sentence, for the first step of ordering. */
    depositShort:
      rate === 0
        ? "Nothing is due until you approve your proof."
        : rate >= 1
          ? "Your payment is 100% refundable until you approve your proof."
          : `A ${share} deposit reserves your workshop spot and is 100% refundable until you approve your proof.`,
    /** One sentence, for the step where the proof is approved. */
    balanceShort:
      rate === 0
        ? "Payment is due only when you approve."
        : rate >= 1
          ? "Until you approve, you can cancel for a full refund."
          : "The remaining balance is due only when you approve.",
    /** The whole arrangement. */
    payment: s.cardPayments
      ? "You pay by card when you place your order. The payment is 100% refundable if you cancel for any reason before approving your proof."
      : rate === 0
        ? "Nothing is due when you order. Once you approve your proof, we email you a secure link to pay."
        : rate >= 1
          ? "After you order, we email you a secure link to pay. The payment is 100% refundable if you cancel for any reason before approving your proof."
          : `After you order, we email you a secure link for a ${share} deposit. It holds your spot in the workshop and covers your custom scaled proof, which arrives ${proof}. You can also choose to pay in full. The remaining balance is due by secure link only after you approve your proof, and what you paid is 100% refundable if you cancel for any reason before then.`,
  };
}

export type StoreFacts = ReturnType<typeof storeFacts>;

/** The two halves of the shipping label on the shop page. */
export function shippingTag(s: PublicSettings): [string, string] {
  if (s.standardShippingCost === 0 || s.freeShippingThreshold === 0) return ["FREE US SHIPPING", "EVERY ORDER"];
  return s.freeShippingThreshold > 0
    ? ["FREE US SHIPPING", `${formatMoney(s.freeShippingThreshold)}+`]
    : ["US SHIPPING", formatMoney(s.standardShippingCost)];
}

/** Puts the facts into text written with {{name}} markers. */
export function fillFacts(text: string, facts: StoreFacts): string {
  return text.replace(/\{\{(\w+)\}\}/g, (marker, name: string) =>
    name in facts ? facts[name as keyof StoreFacts] : marker,
  );
}

/** The same for text that is already HTML. */
export function fillFactsHtml(html: string, facts: StoreFacts): string {
  const safe = Object.fromEntries(
    Object.entries(facts).map(([k, v]) => [
      k,
      v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"),
    ]),
  ) as StoreFacts;
  return fillFacts(html, safe);
}
