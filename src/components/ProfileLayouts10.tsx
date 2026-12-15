"use client";

import { PawLink } from "./PawTransitionProvider";
import { StageTracker } from "./StageTracker";
import { AccountSignOutButton } from "./AccountMenu";
import { ProfileForm } from "./ProfileForm";
import { STAGE_LABEL, type Order, type Session } from "@/lib/account/types";

interface ProfileLayouts10Props {
  session: Session;
  orders: Order[];
}

function money(cents: number) {
  return "$" + (cents / 100).toFixed(2).replace(/\.00$/, "");
}

function day(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function OrderCard({ order }: { order: Order }) {
  const isWaiting = order.stage === "proof_ready";
  const isDelivered = order.stage === "delivered";

  return (
    <li className={`acct-order${isWaiting ? " is-action" : ""}`}>
      <div className="acct-order-media">
        {order.proof?.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img decoding="async"
            src={order.proof.imageUrl}
            alt={`${order.pet.name} — ${order.item}`}
            className="acct-order-thumb"
          />
        ) : (
          <div className="acct-order-thumb acct-order-thumb-empty" aria-hidden="true" />
        )}
      </div>

      <div className="acct-order-main">
        <div className="acct-order-head">
          <div>
            <div className="acct-order-kicker">
              <span className="acct-ref">{order.reference}</span>
              <span>&middot;</span>
              <span>{day(order.placedAt)}</span>
            </div>
            <p className="acct-pet">{order.pet.name}</p>
            <p className="acct-sub">
              {order.item} &middot; <strong>{money(order.priceCents)}</strong>
            </p>
          </div>

          <span
            className={
              "acct-stage-pill" +
              (isWaiting ? " is-waiting" : isDelivered ? " is-done" : "")
            }
          >
            {STAGE_LABEL[order.stage]}
          </span>
        </div>

        <StageTracker stage={order.stage} />

        {order.uploadedFiles && order.uploadedFiles.length > 0 && (
          <div className="acct-proof-strip">
            <span className="acct-proof-strip-label">
              Workshop proof &amp; uploaded files ({order.uploadedFiles.length})
            </span>
            <div className="acct-proof-thumbs">
              {order.uploadedFiles.map((file) => (
                <a
                  key={file.name}
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="acct-proof-mini"
                  title={`Open ${file.name}`}
                >
                  {file.isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img decoding="async" src={file.url} alt={file.name} />
                  ) : (
                    <span>PDF</span>
                  )}
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="acct-order-actions">
          <PawLink className="btn btn-primary btn-sm" href={`/account/orders/${order.reference}`}>
            {isWaiting ? "Check your proof" : "View order & proof"}
          </PawLink>
          {order.trackingUrl && (
            <a className="btn acct-btn-subtle btn-sm" href={order.trackingUrl}>
              Track parcel
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

export function ProfileLayouts10({ session, orders }: ProfileLayouts10Props) {
  const activeOrders = orders.filter((o) => o.stage !== "delivered");
  const pastOrders = orders.filter((o) => o.stage === "delivered");

  return (
    <section style={{ paddingTop: 16, paddingBottom: 72 }}>
      <div className="wrap">
        <div className="acct-split-50">
          <div className="acct-col">
            <div className="acct-col-head">
              <div>
                <h1>
                  Your <span className="accent-gold">profile</span>
                </h1>
              </div>
              <AccountSignOutButton />
            </div>

            <ProfileForm
              initialName={session.customer.name ?? ""}
              initialEmail={session.customer.email}
              initialAddress="Schaumburg, IL 60173"
            />
          </div>

          <div className="acct-col">
            <div className="acct-section">
              <div className="acct-col-head">
                <div>
                  <h2>
                    Your <span className="accent-gold">order</span>
                  </h2>
                </div>
              </div>
              <ul className="acct-order-list">
                {activeOrders.map((o) => (
                  <OrderCard key={o.id} order={o} />
                ))}
              </ul>
            </div>

            <div className="acct-section">
              <h2 className="acct-section-title">Past orders</h2>
              <ul className="acct-order-list">
                {pastOrders.map((o) => (
                  <OrderCard key={o.id} order={o} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
