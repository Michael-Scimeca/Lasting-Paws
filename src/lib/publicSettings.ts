/**
 * The store settings a customer's browser is allowed to know.
 *
 * The admin's settings used to stay in the admin: the bag and checkout asked
 * an endpoint only the workshop can open, were refused, and carried on with
 * numbers typed into the code. Changing the deposit, the shipping price or a
 * product's price changed nothing a customer saw.
 */

import { CONTACT_EMAIL } from "@/lib/site";

export interface ProductOverride {
  enabled: boolean;
  priceOverride?: number;
  badgeOverride?: string;
}

export interface PublicSettings {
  requireDeposit: boolean;
  depositPercent: number;
  freeShippingThreshold: number;
  standardShippingCost: number;
  expressShippingCost: number;
  localPickupEnabled: boolean;
  pickupLocation: string;
  proofTurnaround: string;
  productionTurnaround: string;
  workshopEmail: string;
  acceptingOrders: boolean;
  pauseMessage: string;
  announcementEnabled: boolean;
  announcementText: string;
  productOverrides: Record<string, ProductOverride>;
}

export const DEFAULT_PUBLIC_SETTINGS: PublicSettings = {
  requireDeposit: true,
  depositPercent: 50,
  freeShippingThreshold: 75,
  standardShippingCost: 8,
  expressShippingCost: 18,
  localPickupEnabled: true,
  pickupLocation: "Schaumburg, IL 60173",
  proofTurnaround: "Within 24 hours",
  productionTurnaround: "5–7 business days",
  workshopEmail: CONTACT_EMAIL,
  acceptingOrders: true,
  pauseMessage:
    "Our Schaumburg workshop is currently catching up on custom engravings. Check back shortly or email us directly.",
  announcementEnabled: false,
  announcementText:
    "Hand-engraved in Schaumburg, IL — 50% deposit locks in your scaled 24-hour proof.",
  productOverrides: {},
};

const KEYS = Object.keys(DEFAULT_PUBLIC_SETTINGS) as (keyof PublicSettings)[];

/** Picks the public fields by name, so a private one added later stays private. */
export function toPublicSettings(settings: PublicSettings): PublicSettings {
  return Object.fromEntries(KEYS.map((k) => [k, settings[k]])) as unknown as PublicSettings;
}

/** The deposit share actually in force: none when deposits are switched off. */
export function depositRate(settings: Pick<PublicSettings, "requireDeposit" | "depositPercent">): number {
  return settings.requireDeposit ? settings.depositPercent / 100 : 0;
}
