import { getAdminSettings } from "@/lib/admin/store";
import { allListings, feedDescription, feedImage, finishKind, handlingDays, TRANSIT_DAYS } from "@/lib/listings";
import { toPublicSettings } from "@/lib/publicSettings";
import { BUSINESS_NAME, IS_PLACEHOLDER_DOMAIN, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The product feed for Google Merchant Center. Google fetches it on a schedule. */
export async function GET() {
  if (IS_PLACEHOLDER_DOMAIN) return new Response("The shop has no domain yet.", { status: 404 });
  const settings = toPublicSettings(await getAdminSettings());
  const [handlingMin, handlingMax] = handlingDays(settings);

  const items = allListings(settings).flatMap(({ product, listings }) =>
    listings.map((l) => {
      const fields: [string, string | undefined][] = [
        ["id", l.id],
        ["title", l.title.slice(0, 150)],
        ["description", feedDescription(product).slice(0, 5000)],
        ["link", l.url],
        ["image_link", feedImage(product)],
        ["availability", l.available ? "in_stock" : "out_of_stock"],
        ["price", `${l.price.toFixed(2)} USD`],
        ["condition", "new"],
        ["brand", BUSINESS_NAME],
        // Made by hand, one at a time. There is no barcode to give.
        ["identifier_exists", "no"],
        ["item_group_id", listings.length > 1 ? product.slug : undefined],
        ["size", l.size],
        [finishKind(product), l.finish || undefined],
        ["product_type", "Pet memorial keepsakes"],
        ["min_handling_time", String(handlingMin)],
        ["max_handling_time", String(handlingMax)],
      ];
      const shipping =
        `<g:shipping><g:country>US</g:country><g:service>USPS Priority Mail</g:service>` +
        `<g:price>${l.shippingPrice.toFixed(2)} USD</g:price>` +
        `<g:min_transit_time>${TRANSIT_DAYS[0]}</g:min_transit_time><g:max_transit_time>${TRANSIT_DAYS[1]}</g:max_transit_time></g:shipping>`;
      return `<item>${fields
        .filter(([, v]) => v)
        .map(([k, v]) => `<g:${k}>${escape(v!)}</g:${k}>`)
        .join("")}${shipping}</item>`;
    }),
  );

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>` +
    `<title>${escape(BUSINESS_NAME)}</title><link>${SITE_URL}</link><description>Pet memorial keepsakes</description>\n` +
    `${items.join("\n")}\n</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "X-Robots-Tag": "noindex" } });
}
