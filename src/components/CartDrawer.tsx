"use client";

import { OrderFramePreview } from "./OrderFramePreview";
import { useEffect, useRef } from "react";
import { useCart } from "./CartProvider";
import { usePawTransition } from "./PawTransitionProvider";
import { buildPawFilter, easeInOutCubic, easeOutCubic, loadPawConfig } from "@/lib/pawTransitionConfig";
import { calculateDeposit } from "@/lib/deposit";
import { lineFacts } from "@/lib/lineFacts";
import { formatMoney } from "@/lib/pricing";
import { depositRate } from "@/lib/publicSettings";
import { useModalFocus } from "./useModalFocus";
import { useStoreSettings } from "./StoreSettingsProvider";

function easeOutExpo(x: number) {
  const t = Math.max(0, Math.min(1, x));
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function CartDrawer() {
  const { items, itemCount, subtotal, drawerOpen, setDrawerOpen, updateQuantity, removeItem } =
    useCart();
  const { navigateWithPaw } = usePawTransition();
  const { settings } = useStoreSettings();

  const drawerRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const pawRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const mountedRef = useRef(false);

  useModalFocus(drawerRef, drawerOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen) setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, setDrawerOpen]);

  // Frame-synced Cat Paw Pull-In (open) & Push-Out (close) choreography
  useEffect(() => {
    const drawer = drawerRef.current;
    const backdrop = backdropRef.current;
    const paw = pawRef.current;
    if (!drawer || !backdrop || !paw) return;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    // First mount: park cleanly closed with no animation
    if (!mountedRef.current) {
      mountedRef.current = true;
      drawer.style.transform = drawerOpen ? "translate3d(0%, 0, 0)" : "translate3d(104%, 0, 0)";
      backdrop.style.opacity = drawerOpen ? "1" : "0";
      backdrop.style.pointerEvents = drawerOpen ? "auto" : "none";
      paw.style.opacity = "0";
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      drawer.style.transform = drawerOpen ? "translate3d(0%, 0, 0)" : "translate3d(104%, 0, 0)";
      backdrop.style.opacity = drawerOpen ? "1" : "0";
      backdrop.style.pointerEvents = drawerOpen ? "auto" : "none";
      paw.style.opacity = "0";
      return;
    }

    const cfg = loadPawConfig();
    const vw = window.innerWidth || 1440;
    const drawerW = drawer.getBoundingClientRect().width || Math.min(460, vw);
    const drawerWPct = (drawerW / vw) * 100;
    const openLeftEdgeVw = Math.max(0, 100 - drawerWPct);
    const start = performance.now();

    paw.style.height = "66vh";
    paw.style.transformOrigin = "50% 50%";

    if (drawerOpen) {
      // OPEN: Paw reaches in from off-right (126vw), grabs & pulls drawer open, then glides back off-right
      const totalMs = 760;
      const pullSplit = 0.62;
      backdrop.style.pointerEvents = "auto";

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / totalMs);

        if (t <= pullSplit) {
          const u = t / pullSplit;
          const p = easeOutExpo(u);
          const drawerX = (1 - p) * 104;
          drawer.style.transform = `translate3d(${drawerX.toFixed(2)}%, 0, 0)`;
          backdrop.style.opacity = Math.min(1, p).toFixed(3);

          // Paw starts completely off-right (126vw) and pulls drawer left edge into place
          const startX = 124;
          const targetX = openLeftEdgeVw + 2;
          const pawX = startX + (targetX - startX) * p;
          const pawY = 74 - Math.sin(u * Math.PI) * 9;
          const angle = 16 - 24 * p;
          const blur = Math.sin(u * Math.PI) * 2.5;

          paw.style.opacity = "1";
          paw.style.left = `${pawX.toFixed(2)}vw`;
          paw.style.top = `${pawY.toFixed(2)}vh`;
          paw.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scaleX(-1)`;
          paw.style.filter = buildPawFilter(blur, cfg, true);
        } else {
          const u = (t - pullSplit) / (1 - pullSplit);
          const p = easeInOutCubic(u);
          drawer.style.transform = "translate3d(0%, 0, 0)";
          backdrop.style.opacity = "1";

          // Paw smoothly slides back off the right edge
          const fromX = openLeftEdgeVw + 2;
          const exitX = 128;
          const pawX = fromX + (exitX - fromX) * p;
          const pawY = 74 + p * 12;
          const angle = -8 + 26 * p;
          const blur = Math.sin(u * Math.PI) * 2;

          paw.style.opacity = "1";
          paw.style.left = `${pawX.toFixed(2)}vw`;
          paw.style.top = `${pawY.toFixed(2)}vh`;
          paw.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scaleX(-1)`;
          paw.style.filter = buildPawFilter(blur, cfg, true);
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          paw.style.opacity = "0";
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    } else {
      // CLOSE: Paw reaches up at the drawer's left edge, then shoves the drawer right off-screen
      const totalMs = 660;
      const reachSplit = 0.28;
      backdrop.style.pointerEvents = "none";

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / totalMs);

        if (t <= reachSplit) {
          const u = t / reachSplit;
          const p = easeOutCubic(u);
          drawer.style.transform = "translate3d(0%, 0, 0)";
          backdrop.style.opacity = "1";

          const pawX = openLeftEdgeVw - 3;
          const pawY = 132 + (72 - 132) * p;
          const angle = -18 + 8 * p;

          paw.style.opacity = "1";
          paw.style.left = `${pawX.toFixed(2)}vw`;
          paw.style.top = `${pawY.toFixed(2)}vh`;
          paw.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scaleX(1)`;
          paw.style.filter = buildPawFilter(1.2, cfg, false);
        } else {
          const u = (t - reachSplit) / (1 - reachSplit);
          const p = easeOutExpo(u);
          const drawerX = p * 104;
          drawer.style.transform = `translate3d(${drawerX.toFixed(2)}%, 0, 0)`;
          backdrop.style.opacity = Math.max(0, 1 - p).toFixed(3);

          const startX = openLeftEdgeVw - 3;
          const exitX = 128;
          const pawX = startX + (exitX - startX) * p;
          const pawY = 72 - Math.sin(u * Math.PI) * 8 + p * 8;
          const angle = -10 + 28 * p;
          const blur = Math.sin(u * Math.PI) * 3;

          paw.style.opacity = "1";
          paw.style.left = `${pawX.toFixed(2)}vw`;
          paw.style.top = `${pawY.toFixed(2)}vh`;
          paw.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scaleX(1)`;
          paw.style.filter = buildPawFilter(blur, cfg, false);
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          drawer.style.transform = "translate3d(104%, 0, 0)";
          backdrop.style.opacity = "0";
          paw.style.opacity = "0";
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [drawerOpen]);

  const go = (href: string) => {
    setDrawerOpen(false);
    navigateWithPaw(href);
  };

  const freeShipAt = settings.freeShippingThreshold;
  const remainingForFreeShip = Math.max(0, freeShipAt - subtotal);
  const freeShipPct = freeShipAt > 0 ? Math.min(100, Math.round((subtotal / freeShipAt) * 100)) : 100;
  // Before shipping and tax, which depend on where it is going.
  const { depositAmount, depositPercent } = calculateDeposit(subtotal, "deposit", depositRate(settings));

  return (
    <>
      <div
        ref={backdropRef}
        className={`lp-bag-backdrop${drawerOpen ? " is-open" : ""}`}
        aria-hidden="true"
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        ref={drawerRef}
        className={`lp-bag-drawer${drawerOpen ? " is-open" : ""}`}
        aria-label="Shopping bag"
        role="dialog"
        aria-modal={drawerOpen}
        tabIndex={-1}
        inert={!drawerOpen}
      >
        <div className="lp-bag-head">
          <div>
            <strong>Your Bag</strong>
            <span>
              {itemCount === 0
                ? "Empty"
                : `${itemCount} ${itemCount === 1 ? "keepsake" : "keepsakes"}`}
            </span>
          </div>
          <button
            type="button"
            className="lp-bag-close"
            aria-label="Close shopping bag"
            onClick={() => setDrawerOpen(false)}
          >
            &times;
          </button>
        </div>

        {items.length > 0 && (
          <div className="lp-bag-ship-bar">
            <div className="lp-bag-ship-text">
              {remainingForFreeShip === 0 ? (
                <>
                  <strong>Free US shipping unlocked</strong>
                  {settings.localPickupEnabled && <> &middot; or free Schaumburg pickup</>}
                </>
              ) : (
                <>
                  Add <strong>{formatMoney(remainingForFreeShip)}</strong> more for free US shipping
                  {settings.localPickupEnabled && <> (or free Schaumburg pickup)</>}
                </>
              )}
            </div>
            <div className="lp-bag-ship-track" aria-hidden="true">
              <div className="lp-bag-ship-fill" style={{ width: `${freeShipPct}%` }} />
            </div>
          </div>
        )}

        <div className="lp-bag-body">
          {items.length === 0 ? (
            <div className="lp-bag-empty">
              <p>Your bag is empty.</p>
              <small>
                Every keepsake includes engraving in any language and a free digital proof before
                we cut a single layer.
              </small>
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: 18 }}
                onClick={() => go("/shop")}
              >
                Browse keepsakes
              </button>
            </div>
          ) : (
            <ul className="lp-bag-list">
              {items.map((item) => (
                <li key={item.lineId} className="lp-bag-item">
                  <button
                    type="button"
                    className="lp-bag-thumb-btn"
                    onClick={() => go(`/shop/${item.productSlug}`)}
                    aria-label={`View ${item.productName}`}
                  >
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
                        size="drawer"
                      />
                    ) : (
                      <img decoding="async" loading="lazy" src={item.image} alt={item.productName} className="lp-bag-thumb" />
                    )}
                  </button>
                  <div className="lp-bag-item-info">
                    <div className="lp-bag-item-top">
                      <button
                        type="button"
                        className="lp-bag-item-title"
                        onClick={() => go(`/shop/${item.productSlug}`)}
                      >
                        {item.productName}
                      </button>
                      <strong className="lp-bag-item-price">
                        {item.unavailable ? "—" : formatMoney(item.unitPrice * item.quantity)}
                      </strong>
                    </div>
                    <div className="lp-bag-item-meta">{item.variantLabel}</div>
                    {item.unavailable && (
                      <div className="lp-bag-item-unavailable">
                        Not available right now. Please remove it to check out.
                      </div>
                    )}
                    {lineFacts(item).map((f) => (
                      <div key={f.label} className="lp-bag-item-pers">
                        <span>{f.label}:</span> <strong>{f.value}</strong>
                      </div>
                    ))}
                    {item.addons.length > 0 && (
                      <div className="lp-bag-item-addons">
                        {item.addons.map((a) => `+ ${a.label} (${formatMoney(a.price)})`).join(" · ")}
                      </div>
                    )}
                    <div className="lp-bag-item-controls">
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
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="lp-bag-foot">
            <div className="lp-bag-subtotal">
              <span>Subtotal</span>
              <strong>{formatMoney(subtotal)}</strong>
            </div>
            {!settings.cardPayments && depositPercent > 0 && (
              <div className="lp-bag-deposit-line">
                <span>{depositPercent}% deposit, before shipping &amp; tax</span>
                <strong>{formatMoney(depositAmount)}</strong>
              </div>
            )}
            <p className="lp-bag-proof-note">
              {settings.cardPayments
                ? "You pay by card at checkout. We then email your proof, and you can cancel for a full refund any time before you approve it."
                : "Nothing is charged at checkout. We email your proof first, and the balance is due only after you approve it."}
            </p>
            <div className="lp-bag-actions">
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: "100%" }}
                onClick={() => go("/checkout")}
              >
                Checkout
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ width: "100%" }}
                onClick={() => go("/bag")}
              >
                View full bag
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Cat paw layer synced 1:1 with the Bag drawer slide-in & push-out */}
      <div className="lp-bag-paw-layer" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img decoding="async" loading="lazy"
          ref={pawRef}
          src="/images/paw-swipe.png"
          alt=""
          className="lp-bag-paw-img"
        />
      </div>
    </>
  );
}

