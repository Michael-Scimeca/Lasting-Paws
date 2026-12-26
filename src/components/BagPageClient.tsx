"use client";

import { OrderFramePreview } from "./OrderFramePreview";
import { useCart } from "./CartProvider";
import { PawLink } from "./PawTransitionProvider";
import { lineFacts } from "@/lib/lineFacts";
import { formatMoney, quoteOrder } from "@/lib/pricing";
import { useStoreSettings } from "./StoreSettingsProvider";

export function BagPageClient() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, hydrated } = useCart();

  const { settings } = useStoreSettings();
  const sellable = items.filter((it) => !it.unavailable);
  const blocked = items.length > sellable.length;

  const remaining = Math.max(0, settings.freeShippingThreshold - subtotal);
  const quote = quoteOrder(
    {
      lines: sellable,
      fulfillment: "ship",
      shippingTier: "standard",
      // Where it is going isn't known yet, so tax is named rather than guessed.
      state: "OUT",
      clinicCode: "",
      paymentPlan: "deposit",
    },
    settings,
  );
  const shippingEstimate = quote.shippingCost;
  const estimatedTotal = subtotal + shippingEstimate;

  return (
    <section style={{ paddingTop: 16, paddingBottom: 96 }}>
      <div className="wrap">
        <h1 style={{ fontSize: "clamp(2.4rem, 5vw, 4rem)", marginBottom: 10 }}>
          Your <span className="accent-gold">bag</span>
        </h1>
        <p className="lede" style={{ marginBottom: 32 }}>
          {!hydrated
            ? "Loading your bag..."
            : itemCount === 0
            ? "You haven't added any keepsakes yet."
            : `${itemCount} ${itemCount === 1 ? "keepsake" : "keepsakes"} ready for checkout — every piece includes a free digital proof before anything is cut.`}
        </p>

        {hydrated && items.length === 0 ? (
          <div className="lp-bag-page-empty">
            <p style={{ marginBottom: 18 }}>
              Browse our hand-engraved wooden cases, fur boxes, collar holders, and natural slate
              plaques.
            </p>
            <PawLink href="/shop" className="btn btn-primary">
              Shop all keepsakes
            </PawLink>
          </div>
        ) : (
          <div className="lp-bag-page-grid">
            <div className="lp-bag-page-list">
              {items.map((item) => (
                <article key={item.lineId} className="lp-bag-page-row">
                  <PawLink href={`/shop/${item.productSlug}`} className="lp-bag-page-thumb-link">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {item.frameConfig ? (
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
                        size="bag"
                      />
                    ) : (
                      <img decoding="async" loading="lazy" src={item.image} alt={item.productName} className="lp-bag-page-thumb" />
                    )}
                  </PawLink>
                  <div className="lp-bag-page-info">
                    <div className="lp-bag-item-top">
                      <PawLink
                        href={`/shop/${item.productSlug}`}
                        className="lp-bag-page-title"
                      >
                        {item.productName}
                      </PawLink>
                      <strong className="lp-bag-page-price">
                        {item.unavailable ? "—" : formatMoney(item.unitPrice * item.quantity)}
                      </strong>
                    </div>
                    <p className="lp-bag-page-meta">{item.variantLabel}</p>

                    {item.unavailable && (
                      <p className="lp-bag-item-unavailable">
                        Not available right now. Please remove it to check out.
                      </p>
                    )}
                    {lineFacts(item).map((f) => (
                      <p key={f.label} className="lp-bag-page-pers">
                        <strong>{f.label}:</strong> {f.value}
                      </p>
                    ))}
                    {item.addons.length > 0 && (
                      <p className="lp-bag-page-addons">
                        {item.addons.map((a) => `+ ${a.label} (${formatMoney(a.price)})`).join(" · ")}
                      </p>
                    )}

                    <div className="lp-bag-item-controls" style={{ marginTop: 14 }}>
                      <div className="lp-qty-box" role="group" aria-label="Quantity">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateQuantity(item.lineId, item.quantity - 1)}
                        >
                          &minus;
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateQuantity(item.lineId, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="lp-bag-remove"
                        onClick={() => removeItem(item.lineId)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="lp-summary-card">
              <h2>Order summary</h2>
              {remaining > 0 ? (
                <p className="lp-summary-ship-note">
                  Add <strong>{formatMoney(remaining)}</strong> more for free US shipping
                  {settings.localPickupEnabled && <> — or choose free pickup in Schaumburg, IL at checkout</>}.
                </p>
              ) : (
                <p className="lp-summary-ship-note is-free">
                  Free US shipping unlocked
                  {settings.localPickupEnabled && <> (or free Schaumburg workshop pickup)</>}.
                </p>
              )}

              <div className="lp-summary-lines">
                <div>
                  <span>Subtotal</span>
                  <strong>{formatMoney(subtotal)}</strong>
                </div>
                <div>
                  <span>Estimated shipping</span>
                  <strong>{shippingEstimate === 0 ? "Free" : formatMoney(shippingEstimate)}</strong>
                </div>
                <div className="lp-summary-total">
                  <span>Estimated total before tax</span>
                  <strong>{formatMoney(estimatedTotal)}</strong>
                </div>
                <div className="lp-summary-balance">
                  <span>Illinois sales tax (IL delivery and pickup only)</span>
                  <strong>Shown at checkout</strong>
                </div>
              </div>

              {blocked ? (
                <p className="lp-summary-ship-note" role="status">
                  One of these isn&rsquo;t available right now. Remove it to continue.
                </p>
              ) : (
                <PawLink
                  href="/checkout"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: 18 }}
                >
                  Checkout
                </PawLink>
              )}
              <PawLink
                href="/shop"
                className="btn btn-ghost"
                style={{ width: "100%", marginTop: 10 }}
              >
                Continue shopping
              </PawLink>

              <p className="lp-bag-proof-note" style={{ marginTop: 16 }}>
                {settings.cardPayments ? "You pay by card at checkout." : "Nothing is charged at checkout."}
                {!settings.cardPayments && settings.requireDeposit && settings.depositPercent > 0 && (
                  <>
                    {" "}
                    A {settings.depositPercent}% deposit, sent as a secure link, holds your place.
                  </>
                )}{" "}
                It&rsquo;s refundable in full right up until you approve your proof.
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
