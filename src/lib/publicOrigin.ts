import { IS_PLACEHOLDER_DOMAIN, SITE_URL } from "@/lib/site";

/**
 * The address to put in a link that leaves this computer.
 *
 * Behind a proxy Next sees its own address, so links made from the request's
 * origin went out pointing at localhost. The address the browser used is
 * right, unless that is itself a local one and the shop has a real domain.
 */
export function publicOrigin(request: Request): string {
  const h = request.headers;
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(",")[0].trim();
  const local = !host || /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/i.test(host);
  if (local && !IS_PLACEHOLDER_DOMAIN) return SITE_URL;
  if (!host) return new URL(request.url).origin;
  const proto =
    h.get("x-forwarded-proto")?.split(",")[0].trim() || new URL(request.url).protocol.replace(":", "");
  return `${proto === "http" ? "http" : "https"}://${host}`;
}
