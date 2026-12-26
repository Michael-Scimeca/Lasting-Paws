/**
 * One place for every piece of business identity.
 *
 * Everything here reads from the environment with the placeholder as a
 * fallback, so going live is a matter of setting variables rather than
 * hunting through 25 files. Set them in .env.local for local work, and in
 * your host's environment settings for production.
 */

const raw = process.env.NEXT_PUBLIC_SITE_DOMAIN?.trim() || "lastingpaws.example";

/** Bare domain, no scheme, no trailing slash. */
export const SITE_DOMAIN = raw.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** Full origin, e.g. https://lastingpaws.com */
export const SITE_URL = `https://${SITE_DOMAIN}`;

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || `hello@${SITE_DOMAIN}`;

/** Shown in the footer and to search engines once it is set. */
export const CONTACT_PHONE = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "";

export const ORDERS_EMAIL =
  process.env.NEXT_PUBLIC_ORDERS_EMAIL?.trim() || `orders@${SITE_DOMAIN}`;

/** The name that appears on terms, invoices and policies. */
export const BUSINESS_NAME =
  process.env.NEXT_PUBLIC_BUSINESS_NAME?.trim() || "Lasting Paws";

/** Legal entity name, if it differs from the trading name. */
export const LEGAL_NAME = process.env.NEXT_PUBLIC_LEGAL_NAME?.trim() || BUSINESS_NAME;

/** Must be a real address you are willing to publish — CAN-SPAM requires one. */
export const BUSINESS_ADDRESS =
  process.env.NEXT_PUBLIC_BUSINESS_ADDRESS?.trim() || "Schaumburg, Illinois";

/**
 * The domain chosen for launch, NOT YET REGISTERED.
 *
 * Nothing points at it until it is bought and NEXT_PUBLIC_SITE_DOMAIN is set.
 * Checked available December 2026 at standard registration price; availability
 * is not a reservation, so confirm before relying on it.
 *
 * When you buy it:  node scripts/set-domain.mjs getlastingpaws.com
 */
export const PENDING_DOMAIN = "getlastingpaws.com";

export const PENDING_DOMAIN_REGISTER_URL =
  "https://www.godaddy.com/domainsearch/find?domainToCheck=getlastingpaws.com&key=gd_mcp_server&itc=gd_mcp_server";

/** True while the placeholder domain is still in use. */
export const IS_PLACEHOLDER_DOMAIN = SITE_DOMAIN.endsWith(".example");

/** True once the chosen domain is actually the one in use. */
export const PENDING_DOMAIN_IS_LIVE = SITE_DOMAIN === PENDING_DOMAIN;

export function absoluteUrl(pathname = "/"): string {
  return `${SITE_URL}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}
