import Stripe from "stripe";
import { audit } from "@/lib/admin/audit";
import { progressOrder } from "@/lib/admin/orderProgress";
import { findOrderFolder, patchOrderFile, readRawOrder, type AdminOrderRecord } from "@/lib/admin/store";
import { formatMoney } from "@/lib/pricing";
import { BUSINESS_NAME } from "@/lib/site";
import { emailWorkshop } from "@/lib/workshopEmail";

/**
 * Card payment through Stripe's own page. Server only.
 *
 * No card detail touches this site: the customer goes to Stripe to pay and
 * comes back. An order is only marked paid when Stripe says so itself, in a
 * signed message. Coming back to the site proves nothing.
 */

let client: Stripe | null = null;

function stripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !process.env.STRIPE_WEBHOOK_SECRET) return null;
  client ??= new Stripe(key);
  return client;
}

type PayPart = "first" | "balance";

/** What can be paid by card right now, if anything. */
export function amountDueNow(
  record: Pick<AdminOrderRecord, "status" | "depositStatus" | "depositAmount" | "balanceDue">,
): { part: PayPart; amount: number } | null {
  if (record.status === "cancelled") return null;
  if (record.depositStatus === "deposit_pending" && record.depositAmount > 0) {
    return { part: "first", amount: record.depositAmount };
  }
  if (record.depositStatus === "balance_due" && record.balanceDue > 0) {
    return { part: "balance", amount: record.balanceDue };
  }
  return null;
}

/** True when this order can be paid on Stripe's page. */
export function canPayByCard(record: AdminOrderRecord, raw: Record<string, unknown>): boolean {
  // The short form asks for no address, so its total has no shipping or tax.
  return stripe() !== null && raw.source !== "order-form" && amountDueNow(record) !== null;
}

/**
 * The address of the Stripe page for what is owed, or null if it can't be
 * paid that way.
 *
 * A page already open for the same amount is handed back rather than a second
 * one made, so two tabs can't take the money twice.
 */
export async function paymentPage(
  folder: string,
  record: AdminOrderRecord,
  orderUrl: string,
): Promise<string | null> {
  const api = stripe();
  const raw = await readRawOrder(folder);
  const due = amountDueNow(record);
  if (!api || !raw || !due || !canPayByCard(record, raw)) return null;
  const cents = Math.round(due.amount * 100);

  if (typeof raw.stripeSessionId === "string") {
    const open = await api.checkout.sessions.retrieve(raw.stripeSessionId).catch(() => null);
    if (open?.status === "open") {
      if (open.amount_total === cents && open.url) return open.url;
      await api.checkout.sessions.expire(open.id).catch(() => null);
    }
    // Paid, and the message saying so is still on its way.
    if (open?.status === "complete" && open.metadata?.part === due.part) return null;
  }

  const pieces = record.items.map((i) => `${i.quantity} × ${i.productName}`).join(", ");
  const link = new URL(orderUrl);
  link.searchParams.set("paid", "1");
  const session = await api.checkout.sessions.create({
    mode: "payment",
    customer_email: record.email,
    client_reference_id: record.reference,
    metadata: { reference: record.reference, part: due.part },
    payment_intent_data: {
      description: `${BUSINESS_NAME} order ${record.reference}`,
      metadata: { reference: record.reference },
    },
    // One line for the agreed total. Discounts, shipping and tax were worked
    // out and shown before this page, and a second sum could disagree.
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: cents,
          product_data: {
            name: `Order ${record.reference}${due.part === "balance" ? ", remaining balance" : ""}`,
            description: `${pieces}. Includes shipping and tax.`.slice(0, 500),
          },
        },
      },
    ],
    success_url: link.href,
    cancel_url: orderUrl,
  });
  await patchOrderFile(folder, () => ({ stripeSessionId: session.id }));
  return session.url;
}

/** Checks that a message really came from Stripe. Throws if it did not. */
export function readStripeEvent(body: string, signature: string): Stripe.Event | null {
  const api = stripe();
  if (!api) return null;
  return api.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
}

/** A bank payment that failed after the page was finished. Lets them try again. */
export async function forgetPaymentPage(session: Stripe.Checkout.Session): Promise<void> {
  const folder = session.metadata?.reference ? await findOrderFolder(session.metadata.reference) : null;
  if (!folder) return;
  await patchOrderFile(folder, (raw) => (raw.stripeSessionId === session.id ? { stripeSessionId: null } : null));
}

/** Marks an order paid. Safe to call twice: Stripe repeats itself. */
export async function recordPayment(session: Stripe.Checkout.Session): Promise<void> {
  if (session.payment_status !== "paid") return;
  const reference = session.metadata?.reference;
  // Not one of ours: the same Stripe account can sell other things.
  if (!reference) return;
  const paid = (session.amount_total ?? 0) / 100;
  const folder = await findOrderFolder(reference);
  if (!folder) {
    await emailWorkshop(
      `Payment without an order: ${reference}`,
      `${formatMoney(paid)} arrived in Stripe for ${reference}, and there is no such order. Check it in Stripe.`,
    );
    return;
  }

  let outcome: "paid" | "repeat" | "check" = "repeat";
  await patchOrderFile(folder, (raw, before) => {
    const seen = Array.isArray(raw.stripePayments) ? (raw.stripePayments as { session?: string }[]) : [];
    if (seen.some((p) => p.session === session.id)) return null;
    const now = new Date().toISOString();
    const payment = {
      session: session.id,
      intent: typeof session.payment_intent === "string" ? session.payment_intent : undefined,
      amount: paid,
      at: now,
    };
    const stripePayments = [...seen, payment];
    const due = before && amountDueNow(before);
    // Cancelled since, paid some other way, or not the amount asked for. The
    // money is written down and a person decides.
    if (!before || !due || session.currency !== "usd" || Math.round(due.amount * 100) !== session.amount_total) {
      outcome = "check";
      return { stripePayments };
    }
    outcome = "paid";
    const owed = Math.round((before.total - before.depositAmount) * 100);
    const depositStatus = due.part === "balance" || owed <= 0 ? "paid_in_full" : "deposit_paid";
    return { stripePayments, ...progressOrder(before, { depositStatus }, now) };
  });

  if (outcome === "repeat") return;
  await audit({
    action: outcome === "paid" ? "order.payment.received" : "order.payment.check",
    target: folder,
    detail: `${formatMoney(paid)} by card`,
  });
  await emailWorkshop(
    outcome === "paid" ? `Paid: ${reference}` : `Check this payment: ${reference}`,
    outcome === "paid"
      ? `${formatMoney(paid)} arrived by card for ${reference}. You can make the proof.`
      : `${formatMoney(paid)} arrived by card for ${reference}, but it doesn't match what the order was waiting for. It may be cancelled or already paid. Check the order, and refund it in Stripe if it shouldn't have been taken.`,
  );
}
