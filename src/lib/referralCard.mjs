import { renderSVG } from "uqr";

/**
 * Puts the web address, the contact details and the QR code into the referral
 * card's print sheet (content/business/referral-card-print.html). Plain
 * JavaScript, because the site and scripts/make-referral-card.mjs both use it.
 *
 * @param {string} html
 * @param {{ domain: string, email: string, phone?: string, link?: string }} card
 *   `link` is where the code goes; the site's front page when it is left out.
 * @returns {string}
 */
export function fillReferralCard(html, { domain, email, phone = "", link }) {
  const qr = renderSVG(link || `https://${domain}`, {
    ecc: "M",
    border: 0,
    blackColor: "#20251f",
    whiteColor: "transparent",
  }).replace(/\s*\n\s*/g, "");
  const contact = [email, phone]
    .filter(Boolean)
    .map((line) => `<span>${escapeHtml(line)}</span>`)
    .join("");
  const values = { site: escapeHtml(domain), contact, qr };
  return html.replace(/\{\{(site|contact|qr)\}\}/g, (_, key) => values[key]);
}

/** @param {string} text */
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
