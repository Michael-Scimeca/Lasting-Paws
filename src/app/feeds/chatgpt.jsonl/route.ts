import { getAdminSettings } from "@/lib/admin/store";
import { allListings, feedDescription, feedImage, finishKind } from "@/lib/listings";
import { toPublicSettings } from "@/lib/publicSettings";
import { absoluteUrl, BUSINESS_NAME, IS_PLACEHOLDER_DOMAIN, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * The product feed for ChatGPT, one product option to a line.
 * https://developers.openai.com/commerce/specs/file-upload/products.md
 */
export async function GET() {
  if (IS_PLACEHOLDER_DOMAIN) return new Response("The shop has no domain yet.", { status: 404 });
  const settings = toPublicSettings(await getAdminSettings());

  const rows = allListings(settings).flatMap(({ product, listings }) =>
    listings.map((l) =>
      JSON.stringify({
        item_id: l.id,
        ...(listings.length > 1
          ? {
              group_id: product.slug,
              listing_has_variations: true,
              variant_dict: { size: l.size, ...(l.finish ? { [finishKind(product)]: l.finish } : {}) },
            }
          : {}),
        title: l.title.slice(0, 150),
        description: feedDescription(product).slice(0, 5000),
        url: l.url,
        brand: BUSINESS_NAME,
        seller_name: BUSINESS_NAME,
        seller_url: SITE_URL,
        image_url: feedImage(product),
        availability: l.available ? "in_stock" : "out_of_stock",
        price: `${l.price.toFixed(2)} USD`,
        shipping_price: `${l.shippingPrice.toFixed(2)} USD`,
        target_countries: ["US"],
        // A finished piece carries a pet's name and can't come back for a
        // change of mind. The policy page has the rest: refunds before the
        // proof is approved, and free remakes.
        accepts_returns: false,
        return_policy: absoluteUrl("/refunds"),
      }),
    ),
  );
  return new Response(`${rows.join("\n")}\n`, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
