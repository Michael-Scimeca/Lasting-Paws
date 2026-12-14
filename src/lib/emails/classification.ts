/**
 * CAN-SPAM: transactional or commercial?
 *
 * The FTC applies a "primary purpose" test. Order, proof and shipping mail is
 * transactional — it only needs truthful routing information. But a
 * transactional email whose subject line or opening reads as promotional
 * becomes commercial, and commercial mail needs an opt-out link, a physical
 * postal address and an honest subject line. Penalties run to $53,088 per
 * email, and the FTC's September 2026 notice keeps that figure for all of 2026.
 *
 * Abandoned-cart and review-request mail is treated as COMMERCIAL here. It is
 * arguable either way; this is the safe side of the argument.
 *
 * The practical rule that follows: keep upsells out of transactional mail. One
 * promotional paragraph in a shipping confirmation reclassifies the whole
 * message.
 */

export type EmailClass = "transactional" | "commercial";

export interface EmailClassification {
  kind: EmailClass;
  /** Commercial mail must carry these. */
  needsUnsubscribe: boolean;
  needsPostalAddress: boolean;
  /** Must be checked against the suppression list before sending. */
  honorsSuppression: boolean;
  why: string;
}

const COMMERCIAL_IDS = new Set([
  "review-request",
  "abandoned-cart",
  "anniversary-remembrance",
  "welcome-signup",
  "newsletter",
]);

export function classifyEmail(id: string): EmailClassification {
  const commercial = COMMERCIAL_IDS.has(id);
  return {
    kind: commercial ? "commercial" : "transactional",
    needsUnsubscribe: commercial,
    needsPostalAddress: commercial,
    honorsSuppression: commercial,
    why: commercial
      ? "Primary purpose is promotional, so CAN-SPAM's opt-out and postal-address rules apply."
      : "Primary purpose is this customer's own order. Keep promotional content out of it, or it becomes commercial.",
  };
}

/**
 * The full set of 18 lifecycle & compliance emails a custom-order memorial
 * workshop needs. All 18 templates are built in src/lib/emails/templates.ts,
 * including the FTC-required delay option notice and CAN-SPAM footers on
 * commercial templates.
 */
export const EMAIL_PLAN: {
  id: string;
  name: string;
  when: string;
  built: boolean;
  required?: "ftc";
}[] = [
  { id: "order-confirmation", name: "Order received", when: "Immediately after checkout", built: true },
  { id: "confirm-email", name: "Email verification code", when: "Account sign-in", built: true },
  { id: "welcome-signup", name: "Welcome", when: "After account creation", built: true },
  { id: "deposit-receipt", name: "Deposit receipt", when: "When the deposit clears", built: true },
  { id: "files-needed", name: "Files still needed", when: "Paid but no uploads yet — the ship clock has not started", built: true },
  { id: "files-received", name: "Files received", when: "Everything is in hand; the clock starts now", built: true },
  { id: "proof-ready", name: "Proof ready", when: "Proof sent for approval", built: true },
  { id: "proof-reminder", name: "Proof reminder", when: "No answer after a few days — gently", built: true },
  { id: "proof-approved", name: "Proof approved", when: "Confirms the ship-by date", built: true },
  { id: "in-production", name: "In production", when: "Engraving started", built: true },
  { id: "delay-notice", name: "Delay option notice", when: "BEFORE the promised ship date, when it will slip", built: true, required: "ftc" },
  { id: "balance-due", name: "Balance due", when: "Before pickup or dispatch", built: true },
  { id: "ready-pickup", name: "Ready for pickup", when: "With hours and the Schaumburg address", built: true },
  { id: "shipped", name: "Shipped", when: "With tracking", built: true },
  { id: "delivery-confirmation", name: "Delivered", when: "After delivery", built: true },
  { id: "cancellation-refund", name: "Cancellation and refund", when: "When an order is cancelled", built: true },
  { id: "review-request", name: "Review request", when: "A while after delivery", built: true },
  { id: "abandoned-cart", name: "Abandoned cart", when: "Left without ordering", built: true },
];
