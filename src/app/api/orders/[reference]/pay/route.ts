import { NextResponse } from "next/server";
import { openOrder } from "@/lib/account/customerOrder";
import { paymentPage } from "@/lib/payments";
import { publicOrigin } from "@/lib/publicOrigin";
import { clientKey, rateLimit } from "@/lib/ratelimit";
import { IS_PLACEHOLDER_DOMAIN, SITE_URL } from "@/lib/site";

export const runtime = "nodejs";

/** Opens Stripe's page for what is owed on an order. A plain form posts here. */
export async function POST(request: Request, context: { params: Promise<{ reference: string }> }) {
  const limited = await rateLimit(`pay:${clientKey(request)}`, 30, 60 * 60 * 1000);
  if (!limited.allowed) {
    return NextResponse.json({ error: "Please try again in a little while." }, { status: 429 });
  }
  const { reference } = await context.params;
  const form = await request.formData().catch(() => null);
  const key = form?.get("key");
  const access = await openOrder(reference, typeof key === "string" ? key : undefined);
  if (!access?.key) {
    return NextResponse.json({ error: "We couldn't open that order. Please use the link we gave you." }, { status: 404 });
  }
  const origin = IS_PLACEHOLDER_DOMAIN ? publicOrigin(request) : SITE_URL;
  const orderUrl = `${origin}/account/orders/${access.record.reference}?key=${encodeURIComponent(access.key)}`;
  let page: string | null = null;
  try {
    page = await paymentPage(access.folder, access.record, orderUrl);
  } catch (err) {
    console.error(`[pay] ${access.record.reference} could not open a payment page`, err);
    return NextResponse.redirect(`${orderUrl}&pay=failed`, 303);
  }
  return NextResponse.redirect(page ?? `${orderUrl}&paid=1`, 303);
}
