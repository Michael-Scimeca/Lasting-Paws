"use client";

import { useEffect, useState } from "react";
import { PawLink } from "./PawTransitionProvider";
import { ProfileForm } from "./ProfileForm";
import { readPlacedOrders, type PlacedOrderRecord } from "./CartProvider";
import { useStoreSettings } from "./StoreSettingsProvider";
import { formatMoney } from "@/lib/pricing";
import { readSavedPieces, removePiece, type SavedPiece } from "@/lib/savedPieces";

/**
 * What a customer can see without signing in: the orders placed, the pieces
 * saved and the details kept in this browser. There are no accounts yet, and
 * an order opens with the private link given when it was placed.
 */
export function DeviceAccount({ demoSignIn }: { demoSignIn: boolean }) {
  const { settings } = useStoreSettings();
  const [orders, setOrders] = useState<PlacedOrderRecord[] | null>(null);
  const [pieces, setPieces] = useState<SavedPiece[]>([]);

  useEffect(() => {
    setOrders(readPlacedOrders());
    const refresh = () => setPieces(readSavedPieces());
    refresh();
    window.addEventListener("lp:saved-pieces", refresh);
    return () => window.removeEventListener("lp:saved-pieces", refresh);
  }, []);

  return (
    <section style={{ paddingTop: 16, paddingBottom: 72 }}>
      <div className="wrap">
        <div className="acct-split-50">
          <div className="acct-col">
            <div className="acct-section">
              <div className="acct-col-head">
                <h1>
                  Your <span className="accent-gold">orders</span>
                </h1>
              </div>
              {orders && orders.length > 0 ? (
                <ul className="acct-order-list">
                  {orders.map((o) => (
                    <DeviceOrder key={o.orderNumber} order={o} />
                  ))}
                </ul>
              ) : (
                <p className="acct-sub">
                  {orders ? "No orders have been placed from this browser." : "Looking for your orders…"}
                </p>
              )}
              <p className="acct-sub">
                Ordered on another phone or computer? Open the private link you were given when you
                ordered, or email{" "}
                <a href={`mailto:${settings.workshopEmail}`}>{settings.workshopEmail}</a> and
                we&rsquo;ll send it again.
              </p>
              {demoSignIn && (
                <p className="acct-sub">
                  <PawLink href="/signin">Demo sign-in with sample orders</PawLink> (development only)
                </p>
              )}
            </div>
          </div>

          <div className="acct-col">
            <div className="acct-section">
              <h2 className="acct-section-title">Saved for later</h2>
              {pieces.length > 0 ? (
                <ul className="acct-order-list">
                  {pieces.map((p) => (
                    <li key={p.slug} className="acct-order">
                      <div className="acct-order-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.image} alt="" className="acct-order-thumb" decoding="async" />
                      </div>
                      <div className="acct-order-main">
                        <p className="acct-pet">{p.name}</p>
                        <div className="acct-order-actions">
                          <PawLink className="btn btn-primary btn-sm" href={`/shop/${p.slug}`}>
                            Carry on
                          </PawLink>
                          <button
                            type="button"
                            className="btn acct-btn-subtle btn-sm"
                            style={{ border: 0 }}
                            onClick={() => removePiece(p.slug)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="acct-sub">
                  Nothing saved yet. Use &ldquo;Save for later&rdquo; on any piece in{" "}
                  <PawLink href="/shop">the shop</PawLink>.
                </p>
              )}
            </div>

            <div className="acct-section">
              <h2 className="acct-section-title">Your details</h2>
              <ProfileForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DeviceOrder({ order }: { order: PlacedOrderRecord }) {
  const first = order.items?.[0];
  return (
    <li className="acct-order">
      <div className="acct-order-media">
        {first?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={first.image} alt="" className="acct-order-thumb" decoding="async" />
        ) : (
          <div className="acct-order-thumb acct-order-thumb-empty" aria-hidden="true" />
        )}
      </div>
      <div className="acct-order-main">
        <div className="acct-order-kicker">
          <span className="acct-ref">{order.orderNumber}</span>
          <span>&middot;</span>
          <span>{order.placedAt}</span>
        </div>
        <p className="acct-pet">{first?.personalization?.petName || first?.productName || "Your order"}</p>
        <p className="acct-sub">
          {first?.productName}
          {order.items?.length > 1 && ` + ${order.items.length - 1} more`} &middot;{" "}
          <strong>{formatMoney(order.total)}</strong>
        </p>
        <div className="acct-order-actions">
          {order.orderUrl ? (
            <PawLink className="btn btn-primary btn-sm" href={order.orderUrl}>
              See its progress
            </PawLink>
          ) : (
            <span className="acct-sub">Email us for its private link.</span>
          )}
        </div>
      </div>
    </li>
  );
}
