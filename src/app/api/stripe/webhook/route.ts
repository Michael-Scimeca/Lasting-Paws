import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { forgetPaymentPage, readStripeEvent, recordPayment } from "@/lib/payments";

export const runtime = "nodejs";

/** Stripe says a payment went through. Nothing here is believed unsigned. */
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const body = await request.text();
  if (!signature) return NextResponse.json({ error: "Not signed." }, { status: 400 });

  let event: Stripe.Event | null;
  try {
    event = readStripeEvent(body, signature);
  } catch {
    return NextResponse.json({ error: "Bad signature." }, { status: 400 });
  }
  if (!event) return NextResponse.json({ error: "Card payment is off." }, { status: 404 });

  // Bank payments finish later than cards, and say so in the second one.
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    // An error answers 500, and Stripe tries again later.
    await recordPayment(event.data.object);
  } else if (event.type === "checkout.session.async_payment_failed") {
    await forgetPaymentPage(event.data.object);
  }
  return NextResponse.json({ received: true });
}
