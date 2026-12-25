/**
 * Who is calling, from the proxy headers.
 *
 * X-Forwarded-For is a list the caller starts and each proxy adds to, so the
 * first entry is whatever the caller typed. Trusting it let anyone reset their
 * own login lockout by sending a different made-up address each time. The last
 * entry is the one written by the server nearest to this one, which is the only
 * one the caller cannot choose.
 *
 * TRUSTED_PROXY_HOPS is how many proxies of yours sit in front of the site. The
 * default of 1 suits a single host or CDN. Behind two (a CDN, then a load
 * balancer) set it to 2, or every visitor shares the CDN's address.
 */
export function clientIpFrom(h: { get(name: string): string | null }): string {
  const hops = Math.max(1, Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? "1", 10) || 1);
  const chain = (h.get("x-forwarded-for") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (chain.length > 0) return chain[Math.max(0, chain.length - hops)].slice(0, 64);
  return h.get("x-real-ip")?.trim().slice(0, 64) || "local";
}
