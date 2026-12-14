import crypto from "crypto";
import { POLICIES } from "@/data/policies";

/**
 * Which version of the terms a customer accepted.
 *
 * No federal rule bans a non-refundable deposit on custom goods, but the terms
 * have to be clearly disclosed BEFORE payment, and they cannot override the
 * Mail Order Rule refund duty. When a dispute lands months later, the question
 * is what the customer actually agreed to — so each order stores the version
 * in force at the time, and the text of every version stays in git.
 *
 * Bump TERMS_VERSION whenever the deposit, refund or custom-goods wording
 * changes. The content hash is a check that the text did not drift without
 * the version being bumped.
 */

export const TERMS_VERSION = "2026-12-13";

/** Short hash of the live policy text, recomputed at import. */
export function termsContentHash(): string {
  const text = Object.values(POLICIES)
    .map((p) => (typeof p === "string" ? p : JSON.stringify(p)))
    .join("\n");
  return crypto.createHash("sha256").update(text).digest("hex").slice(0, 12);
}

export function currentTermsStamp(): string {
  return `${TERMS_VERSION}+${termsContentHash()}`;
}
