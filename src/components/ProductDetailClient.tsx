"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { CatalogProduct } from "@/data/catalog";
import { getAddonImage } from "@/data/addons";
import { useCart } from "./CartProvider";
import { PawLink, usePawTransition } from "./PawTransitionProvider";
import { calculateDeposit, DEPOSIT_PERCENT } from "@/lib/deposit";

const TEST_PET_PRESETS = [
  {
    petName: "Biscuit",
    dates: "2011 – 2026",
    engravingNote: "Good boy. Always by my side.",
    pawMeasurement: "3.75 inch white clay paw disc, 1 inch leather collar",
  },
  {
    petName: "Luna",
    dates: "2014 – 2026",
    engravingNote: "Siempre en nuestro corazón.",
    pawMeasurement: "3.5 inch terracotta clay print",
  },
  {
    petName: "モチ (Mochi)",
    dates: "2015 – 2026",
    engravingNote: "ずっと一緒だよ · Forever loved",
    pawMeasurement: "2.8 inch cat ink paw print card",
  },
  {
    petName: "Sadie",
    dates: "2012 – 2026",
    engravingNote: "Best friend for fourteen years.",
    pawMeasurement: "4.0 inch clay impression + lock of golden fur",
  },
  {
    petName: "Burek",
    dates: "2013 – 2026",
    engravingNote: "Na zawsze w naszych sercach.",
    pawMeasurement: "3.9 inch clay paw disc",
  },
];

export function ProductDetailClient({
  product,
  related,
}: {
  product: CatalogProduct;
  related: CatalogProduct[];
}) {
  const searchParams = useSearchParams();
  const { addItem } = useCart();
  const { navigateWithPaw } = usePawTransition();

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? "standard"
  );
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [petName, setPetName] = useState("");
  const [dates, setDates] = useState("");
  const [engravingNote, setEngravingNote] = useState("");
  const [pawMeasurement, setPawMeasurement] = useState("");
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(product.image);
  const [addedFlash, setAddedFlash] = useState(false);
  const [presetIdx, setPresetIdx] = useState(0);

  const handleQuickFill = () => {
    const sample = TEST_PET_PRESETS[presetIdx % TEST_PET_PRESETS.length];
    setPetName(sample.petName);
    setDates(sample.dates);
    setEngravingNote(sample.engravingNote);
    setPawMeasurement(sample.pawMeasurement);
    if (product.addons.length > 0 && selectedAddons.length === 0) {
      setSelectedAddons([product.addons[0].id]);
    }
    setPresetIdx((i) => i + 1);
  };

  const handleClearFields = () => {
    setPetName("");
    setDates("");
    setEngravingNote("");
    setPawMeasurement("");
    setSelectedAddons([]);
  };

  // Pre-select add-ons if passed via query string (?addons=walnut-upgrade,matching-keychain)
  useEffect(() => {
    const raw = searchParams.get("addons");
    if (!raw) return;
    const ids = raw
      .split(",")
      .map((s) => s.trim())
      .filter((id) => product.addons.some((a) => a.id === id));
    if (ids.length > 0) setSelectedAddons(ids);
  }, [searchParams, product.addons]);

  const activeVariant = useMemo(
    () => product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0],
    [product.variants, selectedVariantId]
  );

  const chosenAddonObjects = useMemo(
    () => product.addons.filter((a) => selectedAddons.includes(a.id)),
    [product.addons, selectedAddons]
  );

  const unitPrice = useMemo(() => {
    const variantDelta = activeVariant?.priceDelta ?? 0;
    const addonsTotal = chosenAddonObjects.reduce((s, a) => s + a.price, 0);
    return product.basePrice + variantDelta + addonsTotal;
  }, [product.basePrice, activeVariant, chosenAddonObjects]);

  const gallery = useMemo(() => {
    const imgs: { src: string; label: string }[] = [{ src: product.image, label: product.name }];
    for (const addon of product.addons.slice(0, 3)) {
      const src = addon.image ?? getAddonImage(addon.id);
      if (!imgs.some((i) => i.src === src)) {
        imgs.push({ src, label: addon.label });
      }
    }
    return imgs;
  }, [product]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const buildPayload = () => ({
    productSlug: product.slug,
    productName: product.name,
    image: product.image,
    variantId: activeVariant?.id ?? "standard",
    variantLabel: activeVariant?.label ?? "Standard Studio Edition",
    unitPrice,
    quantity: qty,
    addons: chosenAddonObjects.map((a) => ({ id: a.id, label: a.label, price: a.price })),
    personalization: {
      petName: petName.trim(),
      dates: dates.trim(),
      engravingNote: engravingNote.trim(),
      pawMeasurement: pawMeasurement.trim() || undefined,
    },
  });

  const handleAddToBag = () => {
    addItem(buildPayload(), true);
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1800);
  };

  const handleBuyNow = () => {
    addItem(buildPayload(), false);
    navigateWithPaw("/checkout");
  };

  return (
    <section style={{ paddingTop: 16, paddingBottom: 96 }}>
      <div className="wrap">
        <nav className="lp-breadcrumb" aria-label="Breadcrumb">
          <PawLink href="/">Home</PawLink>
          <span aria-hidden="true">/</span>
          <PawLink href="/shop">Shop</PawLink>
          <span aria-hidden="true">/</span>
          <span>{product.name}</span>
        </nav>

        <div className="lp-pdp-grid">
          {/* LEFT COLUMN: Gallery + Materials & Craft Details */}
          <div className="lp-pdp-media">
            <div className="lp-pdp-main-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={activeImage} alt={product.alt} className="lp-pdp-main-img" />
              {product.badge && <span className="lp-shop-badge">{product.badge}</span>}
            </div>

            {gallery.length > 1 && (
              <div className="lp-pdp-thumbs" role="group" aria-label="Product gallery">
                {gallery.map((g) => (
                  <button
                    key={g.src}
                    type="button"
                    className={`lp-pdp-thumb-btn${activeImage === g.src ? " is-active" : ""}`}
                    onClick={() => setActiveImage(g.src)}
                    title={g.label}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g.src} alt={g.label} />
                  </button>
                ))}
              </div>
            )}

            <div className="lp-pdp-spec-box">
              <h2>Exact materials &amp; finish</h2>
              <p>{product.materials}</p>

              <h3>What&rsquo;s included with every piece</h3>
              <ul className="lp-pdp-list">
                {product.whatsIncluded.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>

            <div className="lp-pdp-lang-note">
              <strong>Engraved in any language or alphabet</strong>
              <p>
                Spanish, Polish, Chinese, Japanese, Korean, Arabic, Hebrew, Cyrillic, accented
                names, or scanned handwriting — included at no extra charge and confirmed on your
                free proof.
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: Purchase & Personalization Controls */}
          <div className="lp-pdp-buy">
            <h1 className="lp-pdp-title">{product.name}</h1>
            <div className="lp-pdp-price-row">
              <strong className="lp-pdp-price">${unitPrice}</strong>
              {product.meta && <span className="lp-pdp-meta">{product.meta}</span>}
            </div>
            <p className="lp-pdp-desc">{product.description}</p>

            {/* 1. Size / Material Variant */}
            {product.variants.length > 0 && (
              <div className="lp-pdp-block">
                <div className="lp-pdp-block-label">
                  <span>1. Choose size &amp; finish</span>
                </div>
                <div className="lp-pdp-variants">
                  {product.variants.map((v) => {
                    const active = v.id === activeVariant?.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        className={`lp-pdp-variant-btn${active ? " is-active" : ""}`}
                        onClick={() => setSelectedVariantId(v.id)}
                      >
                        <div>
                          <strong>{v.label}</strong>
                          {v.note && <small>{v.note}</small>}
                        </div>
                        <span className="lp-pdp-variant-price">
                          ${product.basePrice + v.priceDelta}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Engraving Personalization */}
            <div className="lp-pdp-block">
              <div className="lp-pdp-block-label">
                <span>2. Engraving details</span>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <button
                    type="button"
                    className="lp-test-fill-btn"
                    onClick={handleQuickFill}
                  >
                    Fill test pet ({TEST_PET_PRESETS[presetIdx % TEST_PET_PRESETS.length].petName})
                  </button>
                  {(petName || dates || engravingNote || pawMeasurement) && (
                    <button
                      type="button"
                      className="lp-test-clear-btn"
                      onClick={handleClearFields}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="lp-pdp-pers-grid">
                <label className="lp-field">
                  <span>Pet&rsquo;s name (any language)</span>
                  <input
                    type="text"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    placeholder="e.g. Biscuit, Luna, モチ, Реx..."
                  />
                </label>
                <label className="lp-field">
                  <span>Dates (optional)</span>
                  <input
                    type="text"
                    value={dates}
                    onChange={(e) => setDates(e.target.value)}
                    placeholder="e.g. 2011 – 2026"
                  />
                </label>
              </div>
              <label className="lp-field" style={{ marginTop: 12 }}>
                <span>Short line, quote, or print/collar note (optional)</span>
                <textarea
                  rows={2}
                  value={engravingNote}
                  onChange={(e) => setEngravingNote(e.target.value)}
                  placeholder="e.g. Good boy. Always. — or clay print diameter / collar width"
                />
              </label>
              <label className="lp-field" style={{ marginTop: 12 }}>
                <span>Clay print size or special measurement (optional)</span>
                <input
                  type="text"
                  value={pawMeasurement}
                  onChange={(e) => setPawMeasurement(e.target.value)}
                  placeholder="e.g. 3.75 inch clay disc (or we'll measure from a photo after checkout)"
                />
              </label>
            </div>

            {/* 3. Optional Add-Ons */}
            {product.addons.length > 0 && (
              <div className="lp-pdp-block">
                <div className="lp-pdp-block-label">
                  <span>3. Optional add-ons</span>
                </div>
                <div className="lp-pdp-addons">
                  {product.addons.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    const imgSrc = addon.image ?? getAddonImage(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        aria-pressed={checked}
                        className={`lp-pdp-addon-btn${checked ? " is-active" : ""}`}
                        onClick={() => toggleAddon(addon.id)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgSrc} alt="" className="lp-pdp-addon-thumb" />
                        <span className="lp-pdp-addon-name">{addon.label}</span>
                        <strong className="lp-pdp-addon-price">+${addon.price}</strong>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity + Purchase CTAs */}
            <div className="lp-pdp-cta-box">
              <div className="lp-pdp-qty-row">
                <div className="lp-qty-box lp-qty-lg" role="group" aria-label="Quantity">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((n) => Math.max(1, n - 1))}
                  >
                    &minus;
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((n) => n + 1)}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={handleAddToBag}
                >
                  {addedFlash ? "Added to bag ✓" : `Add to bag — $${unitPrice * qty}`}
                </button>
              </div>

              <button
                type="button"
                className="btn btn-ghost"
                style={{ width: "100%", marginTop: 10 }}
                onClick={handleBuyNow}
              >
                Buy now &mdash; lock in with ${calculateDeposit(unitPrice * qty, "deposit").depositAmount} deposit
              </button>

              <p className="lp-pdp-deposit-note">
                <strong>{DEPOSIT_PERCENT}% deposit (${calculateDeposit(unitPrice * qty, "deposit").depositAmount})</strong>{" "}
                locks in your workshop spot &amp; scaled proof within 24 hours. Remaining{" "}
                <strong>${calculateDeposit(unitPrice * qty, "deposit").balanceDue}</strong> balance due
                only after you approve &mdash; 100% refundable before approval.
              </p>

              <p className="lp-pdp-turnaround">{product.turnaround}</p>
            </div>
          </div>
        </div>

        {/* Related Keepsakes */}
        {related.length > 0 && (
          <div className="lp-pdp-related">
            <h2 style={{ fontSize: "clamp(1.7rem, 3.2vw, 2.4rem)", marginBottom: 20 }}>
              Pairs well <span className="accent-gold">with this piece</span>
            </h2>
            <div className="lp-shop-grid lp-shop-grid-4">
              {related.map((item) => (
                <article key={item.slug} className="lp-shop-card">
                  <PawLink href={`/shop/${item.slug}`} className="lp-shop-img-link">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="lp-shop-img"
                      loading="lazy"
                    />
                  </PawLink>
                  <div className="lp-shop-card-body">
                    <div className="lp-shop-card-top">
                      <PawLink href={`/shop/${item.slug}`} className="lp-shop-card-title">
                        {item.name}
                      </PawLink>
                      <span className="lp-shop-card-price">{item.priceDisplay}</span>
                    </div>
                    <PawLink
                      href={`/shop/${item.slug}`}
                      className="btn btn-ghost btn-sm"
                      style={{ width: "100%", marginTop: 10 }}
                    >
                      View piece
                    </PawLink>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
