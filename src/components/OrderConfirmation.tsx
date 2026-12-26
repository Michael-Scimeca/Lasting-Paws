"use client";

import { useState } from "react";
import { OrderFramePreview } from "./OrderFramePreview";
import { PawLink } from "./PawTransitionProvider";
import type { PlacedOrderRecord } from "./CartProvider";
import { useStoreSettings } from "./StoreSettingsProvider";
import { PAYMENT_METHOD_LABELS } from "@/lib/deposit";
import { lineFacts } from "@/lib/lineFacts";
import { formatMoney } from "@/lib/pricing";

/** What a customer sees once the workshop has their order. */
export function OrderConfirmation({ order }: { order: PlacedOrderRecord }) {
  const { settings } = useStoreSettings();
  const [copied, setCopied] = useState(false);
  const dueFirst = order.depositAmount ?? 0;
  const payOnPage = settings.cardPayments && Boolean(order.orderUrl);
  const later = order.balanceDue ?? Math.max(0, order.total - dueFirst);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(new URL(order.orderUrl!, window.location.origin).href);
      setCopied(true);
    } catch {
      // No clipboard here. The link itself is right beside the button.
    }
  };

  return (
    <section style={{ paddingTop: 16, paddingBottom: 96 }}>
      <div className="wrap" style={{ maxWidth: 820 }}>
        <div className="lp-order-confirmed">
          <span className="lp-confirmed-badge">Order received &middot; {order.orderNumber}</span>
          <h1 style={{ fontSize: "clamp(2.4rem, 5vw, 3.8rem)", margin: "14px 0 12px" }}>
            Thank you, <span className="accent-gold">{order.customerName}.</span>
          </h1>
          <p className="lede" style={{ marginBottom: 18 }}>
            We have your order.{" "}
            {payOnPage ? (
              <>If you haven&rsquo;t paid yet, you can do that on your order page.</>
            ) : (
              <strong>Nothing has been charged.</strong>
            )}{" "}
            We&rsquo;ll email{" "}
            <strong>{order.email}</strong> with your proof
            {!payOnPage && dueFirst > 0 && <> and a secure link for the {formatMoney(dueFirst)} payment</>}.
            Nothing is engraved until you approve every character.
          </p>

          {order.orderUrl && (
            <div className="lp-confirmed-link">
              <p>
                Follow your order and approve your proof on its own page. Keep the link private and
                somewhere safe: it&rsquo;s how you get back to it.
              </p>
              <div className="cta-row">
                <PawLink href={order.orderUrl} className="btn btn-primary">
                  Open your order page
                </PawLink>
                <button type="button" className="btn btn-ghost" onClick={copyLink}>
                  {copied ? "Link copied" : "Copy the link"}
                </button>
              </div>
            </div>
          )}

          <div className="lp-confirmed-items">
            {order.items.map((item) => (
              <div key={item.lineId} className="lp-confirmed-row">
                {item.frameConfig ? (
                  /* Their piece, not the catalogue's. */
                  <OrderFramePreview
                    config={item.frameConfig}
                    dimensions={item.frameDimensions}
                    productSlug={item.productSlug}
                    productName={item.productName}
                    petName={item.personalization.petName}
                    dates={item.personalization.dates}
                    engravingNote={item.personalization.engravingNote}
                    fallbackImage={item.image}
                    alt={`${item.productName} as you arranged it`}
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img decoding="async" src={item.image} alt={item.productName} />
                )}
                <div style={{ flex: 1 }}>
                  <strong>
                    {item.productName} &times; {item.quantity}
                  </strong>
                  <span>{item.variantLabel}</span>
                  {lineFacts(item).map((f) => (
                    <span key={f.label}>
                      {f.label}: {f.value}
                    </span>
                  ))}
                  {item.addons.length > 0 && (
                    <span>Add-ons: {item.addons.map((a) => a.label).join(", ")}</span>
                  )}
                </div>
                <strong>{formatMoney(item.unitPrice * item.quantity)}</strong>
              </div>
            ))}
          </div>

          <div className="lp-summary-lines" style={{ marginTop: 18 }}>
            <Line label={order.fulfillment === "pickup" ? "Pickup" : "Delivery"} value={order.shippingLabel} />
            <Line label="Subtotal" value={formatMoney(order.subtotal)} />
            {order.discountAmount ? (
              <Line label={order.discountLabel || "Discount"} value={`−${formatMoney(order.discountAmount)}`} />
            ) : null}
            <Line label="Shipping" value={order.shippingCost === 0 ? "Free" : formatMoney(order.shippingCost)} />
            {order.taxAmount ? (
              <Line label={`Illinois sales tax (${order.taxRate}%)`} value={formatMoney(order.taxAmount)} />
            ) : null}
            <Line label="Order total" value={formatMoney(order.total)} strong />
            {dueFirst > 0 && (
              <Line
                label={
                  payOnPage
                    ? "To pay by card, on your order page"
                    : order.paymentPlan === "full"
                    ? "To pay from the link we email"
                    : `${order.depositPercent ?? settings.depositPercent}% deposit, from the link we email`
                }
                value={formatMoney(dueFirst)}
              />
            )}
            <Line label="Due after you approve the proof" value={formatMoney(later)} />
            {order.paymentMethod && (
              <Line label="You'd like to pay by" value={PAYMENT_METHOD_LABELS[order.paymentMethod]} />
            )}
          </div>

          <p className="lp-bag-proof-note" style={{ marginTop: 16 }}>
            Anything to add or change? Email{" "}
            <a href={`mailto:${settings.workshopEmail}?subject=${encodeURIComponent(`Order ${order.orderNumber}`)}`}>
              {settings.workshopEmail}
            </a>{" "}
            and mention {order.orderNumber}.
          </p>

          <div className="cta-row" style={{ marginTop: 26 }}>
            <PawLink href="/shop" className="btn btn-ghost">
              Continue browsing keepsakes
            </PawLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "lp-summary-total" : undefined}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
