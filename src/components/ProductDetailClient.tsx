"use client";

import { useEffect, useMemo, useState } from "react";
import { boardFromMm, serializeLayout } from "@/lib/frameArrange";
import { defaultElements } from "@/lib/keepsakeLayout";
import {
  DEFAULT_FUR_VIAL_ID,
  getFurVial,
  vialPocketMm,
} from "@/data/furVials";
import { symbolSizeMmFor } from "@/lib/symbolLegibility";
import { isRaisedSafeSymbol } from "@/data/lettering";
import { useSearchParams } from "next/navigation";
import type { CatalogProduct } from "@/data/catalog";
import { getAddonImage } from "@/data/addons";
import { useCart } from "./CartProvider";
import { PawLink, usePawTransition } from "./PawTransitionProvider";
import { calculateDeposit, DEPOSIT_PERCENT } from "@/lib/deposit";
import { ArrivalEstimate } from "./ArrivalEstimate";
import {
  getPreviewMaterial,
  getPreviewShape,
  useEngravingPreviewState,
} from "./EngravingPreview";
import { EngravingStudio } from "./EngravingStudio";
import {
  ModularFrameBuilder,
  formatModularFrameSummary,
  getModularFrameDefaults,
  supportsModularFrameBuilder,
  useModularFrameRuntime,
  type ModularFrameConfig,
} from "./ModularFrameBuilder";
import { SavePieceButton } from "./SavePieceButton";
import { LaserTestPanel } from "./LaserTestPanel";
import { resolveProductDimensions } from "@/lib/dimensions";
import {
  RAISED_LETTERING_PRICE,
  getRaisedLetterFinish,
  isRaisedLetteringIncluded,
  type LetteringStyle,
  type RaisedLetterFinishId,
} from "@/data/lettering";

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
  const isModularFrame = supportsModularFrameBuilder(product.slug);
  const [frameConfig, setFrameConfig] = useState<ModularFrameConfig>(() =>
    getModularFrameDefaults(product.slug)
  );
  const [studioLetteringStyle, setStudioLetteringStyle] = useState<LetteringStyle>(() =>
    isRaisedLetteringIncluded(product.slug) ? "raised" : "engraved"
  );
  const [studioRaisedFinish, setStudioRaisedFinish] = useState<RaisedLetterFinishId>("walnut");
  const [heroViewMode, setHeroViewMode] = useState<"builder" | "photo">("builder");
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(product.image);
  const [addedFlash, setAddedFlash] = useState(false);
  const [wrapSignal, setWrapSignal] = useState(0);
  const [presetIdx, setPresetIdx] = useState(0);

  const frameRuntime = useModularFrameRuntime(wrapSignal);

  useEffect(() => {
    setSelectedVariantId(product.variants[0]?.id ?? "standard");
    setFrameConfig(getModularFrameDefaults(product.slug));
    setStudioLetteringStyle(isRaisedLetteringIncluded(product.slug) ? "raised" : "engraved");
    setStudioRaisedFinish("walnut");
    setHeroViewMode("builder");
    setActiveImage(product.image);
  }, [product.slug, product.image, product.variants]);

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

  const previewShape = useMemo(
    () => getPreviewShape(product.slug, activeVariant?.label),
    [product.slug, activeVariant?.label]
  );

  const previewMaterial = useMemo(
    () => getPreviewMaterial(product.materials, product.slug, activeVariant?.label),
    [product.materials, product.slug, activeVariant?.label]
  );

  const engravingState = useEngravingPreviewState(previewMaterial);

  const activeDimensions = useMemo(
    () =>
      resolveProductDimensions({
        productSlug: product.slug,
        variantSize: activeVariant?.size,
        allVariantSizes: product.variants.map((v) => v.size),
        variantLabel: activeVariant?.label,
        defaultSize: product.defaultSize,
        isRoundShape: previewShape === "round",
        pawMeasurement,
      }),
    [
      product.slug,
      product.variants,
      product.defaultSize,
      activeVariant?.size,
      activeVariant?.label,
      previewShape,
      pawMeasurement,
    ]
  );

  // Sync ModularFrameBuilder frame & backer wood when user picks a Birch/Maple vs Solid Walnut variant
  useEffect(() => {
    if (!isModularFrame || !activeVariant?.label) return;
    const lbl = activeVariant.label.toLowerCase();
    if (lbl.includes("solid") && lbl.includes("walnut") && !lbl.includes("birch")) {
      setFrameConfig((prev) => ({
        ...prev,
        outerFinish: "solid-walnut",
        frameWood: "walnut",
        backerWood: "walnut",
      }));
    } else if (lbl.includes("charcoal")) {
      setFrameConfig((prev) => ({
        ...prev,
        outerFinish: "charcoal-birch",
        frameWood: "charcoal",
        backerWood: "birch",
      }));
    } else if (lbl.includes("birch") || lbl.includes("maple")) {
      // "Hard Maple Shadow Frame" is a maple moulding; "Hard Maple & Birch" is a
      // walnut moulding over a maple backer. Reading maple as the frame only when
      // birch is absent keeps the preview matching the SKU the customer paid for.
      const mapleFrame = lbl.includes("maple") && !lbl.includes("birch");
      setFrameConfig((prev) => ({
        ...prev,
        outerFinish: "walnut-birch",
        frameWood: mapleFrame ? "maple" : "walnut",
        backerWood: mapleFrame ? "maple" : "birch",
      }));
    }
  }, [isModularFrame, activeVariant?.label]);

  /**
   * The pocket for the bottle this customer actually chose.
   *
   * Only set when they picked something other than the stock 3 ml, so an
   * order nobody customised still takes the untouched automatic path and
   * produces the same cut file it always did.
   */
  const vialPocketOverride = useMemo(() => {
    if (!frameConfig.showVial) return undefined;
    const pocket = vialPocketMm(getFurVial(frameConfig.vialSizeId ?? DEFAULT_FUR_VIAL_ID));
    return { w: pocket.widthMm, h: pocket.heightMm };
  }, [frameConfig.showVial, frameConfig.vialSizeId]);

  /**
   * The pocket every vial order carries, default size included.
   *
   * Rounded to whole millimetres because that is what the cut file parses,
   * and the laser cannot hold a tenth anyway.
   */
  /**
   * The photo window, sized for this board the same way the preview sizes it.
   *
   * Without this the automatic cut file had no aperture at all, so a piece
   * with a photo window arrived as solid wood.
   */
  const photoAperture = useMemo(() => {
    if (!frameConfig.showPhoto) return undefined;
    const w = activeDimensions?.widthMm ?? 0;
    const h = activeDimensions?.heightMm ?? 0;
    if (w <= 0 || h <= 0) return undefined;
    const el = defaultElements(boardFromMm(w, h)).find((e) => e.id === "photo");
    if (!el) return undefined;
    return `${Math.round(el.widthMm)}x${Math.round(el.heightMm)}`;
  }, [frameConfig.showPhoto, activeDimensions?.widthMm, activeDimensions?.heightMm]);

  const vialPocket = useMemo(() => {
    if (!frameConfig.showVial) return undefined;
    const pocket = vialPocketMm(getFurVial(frameConfig.vialSizeId ?? DEFAULT_FUR_VIAL_ID));
    return `${Math.round(pocket.widthMm)}x${Math.round(pocket.heightMm)}`;
  }, [frameConfig.showVial, frameConfig.vialSizeId]);

  const chosenAddonObjects = useMemo(
    () => product.addons.filter((a) => selectedAddons.includes(a.id)),
    [product.addons, selectedAddons]
  );

  const activeLetteringStyle: LetteringStyle = isModularFrame
    ? frameConfig.letteringStyle
    : studioLetteringStyle;
  const activeRaisedFinish: RaisedLetterFinishId = isModularFrame
    ? frameConfig.raisedFinish
    : studioRaisedFinish;
  /* Raising only the dates is still appliqué work on the bench, so it carries
   * the same charge as raising the name. Billing it off the name alone let a
   * raised date line through for free. */
  const anyRaisedLettering =
    activeLetteringStyle === "raised" ||
    (isModularFrame && frameConfig.subLetteringStyle === "raised");
  const raisedUpsellDelta =
    anyRaisedLettering && !isRaisedLetteringIncluded(product.slug)
      ? RAISED_LETTERING_PRICE
      : 0;

  const unitPrice = useMemo(() => {
    const variantDelta = activeVariant?.priceDelta ?? 0;
    const addonsTotal = chosenAddonObjects.reduce((s, a) => s + a.price, 0);
    return product.basePrice + variantDelta + addonsTotal + raisedUpsellDelta;
  }, [product.basePrice, activeVariant, chosenAddonObjects, raisedUpsellDelta]);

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

  const needsFur = useMemo(
    () =>
      product.whatYouNeed.some((n) => /fur/i.test(n)) ||
      product.whatsIncluded.some((n) => /fur/i.test(n)) ||
      /fur/i.test(product.materials),
    [product]
  );

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const buildPayload = () => {
    const baseNote = engravingNote.trim();
    /* The build used to be appended to the customer's quote as
     * "[Frame layout: …]", because it was the only way to get it to the
     * workshop. That string is engraving text as far as the cut file is
     * concerned: it goes through as the second lettering line and gets burned
     * into the plaque. On an 8x10 the combined line measured 214.5mm wide on a
     * 203mm blank, so it ran off the board as well.
     *
     * The whole arrangement now travels on the order as frameConfig and the
     * admin's build sheet reads it, so the note is the customer's words and
     * nothing else. */
    const buildSummary = isModularFrame
      ? formatModularFrameSummary(frameConfig)
      : undefined;
    const extraAddons =
      anyRaisedLettering
        ? [
            {
              id: "raised-3d-letters",
              label: `Raised 3D Wood Letters (${getRaisedLetterFinish(activeRaisedFinish).label})`,
              price: raisedUpsellDelta,
            },
          ]
        : [];
    return {
      productSlug: product.slug,
      productName: product.name,
      image: product.image,
      variantId: activeVariant?.id ?? "standard",
      variantLabel: activeVariant?.label ?? "Standard Studio Edition",
      unitPrice,
      quantity: qty,
      addons: [
        ...chosenAddonObjects.map((a) => ({ id: a.id, label: a.label, price: a.price })),
        ...extraAddons,
      ],
      personalization: {
        petName: petName.trim(),
        dates: dates.trim(),
        engravingNote: baseNote,
        /* Workshop-facing only. Never reaches the cut file. */
        buildSummary,
        pawMeasurement: pawMeasurement.trim() || undefined,
        // Without this the arrangement dies at "Add to bag": the preview would
        // show one thing and the workshop would cut another.
        layout: frameConfig.layoutTouched
          ? serializeLayout(
              activeDimensions?.widthMm ?? 0,
              activeDimensions?.heightMm ?? 0,
              frameConfig.layoutMm,
              {
                ...(vialPocketOverride ? { vial: vialPocketOverride } : {}),
                // The symbol's footprint is the art at the chosen scale, which
                // only this side knows; without it the drag is serialised with
                // no size and dropped.
                ...(frameConfig.symbolId && frameConfig.symbolId !== "none"
                  ? {
                      symbol: (() => {
                        const mm = symbolSizeMmFor(
                          frameConfig.symbolId,
                          frameConfig.symbolScale
                        );
                        return { w: mm, h: mm };
                      })(),
                    }
                  : {}),
              }
            )
          : undefined,
        // The pocket travels on its own so the automatic layout can cut it
        // too. Without this a customer who never dragged anything got a
        // frame with nowhere for the bottle to sit.
        vialPocket,
        photoAperture,
        // Paid-for appliqué has to reach the workshop as appliqué.
        letteringStyle:
          frameConfig.letteringStyle === "raised" ? "raised" : undefined,
        subLetteringStyle:
          frameConfig.subLetteringStyle === "raised" ? "raised" : undefined,
        // Without this the cut file falls back to its own 14 mm, which is far
        // too small for breed line art whatever the customer chose.
        symbolMm:
          frameConfig.symbolId && frameConfig.symbolId !== "none"
            ? symbolSizeMmFor(frameConfig.symbolId, frameConfig.symbolScale)
            : undefined,
        symbolStyle:
          frameConfig.symbolStyle === "raised" &&
          isRaisedSafeSymbol(
            frameConfig.symbolId,
            symbolSizeMmFor(frameConfig.symbolId, frameConfig.symbolScale)
          )
            ? "raised"
            : undefined,
      },
      // The whole arrangement, so the receipt can show what they built.
      ...(isModularFrame
        ? { frameConfig, frameDimensions: activeDimensions }
        : {}),
    };
  };

  const handleAddToBag = () => {
    addItem(buildPayload(), true);
    if (isModularFrame && heroViewMode === "builder") {
      setWrapSignal((n) => n + 1);
    }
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
          {/* LEFT COLUMN (Sticky on desktop): Live Preview Stage + Gallery Thumbnails */}
          <div className="lp-pdp-media lp-pdp-media-sticky">
            {isModularFrame ? (
              <ModularFrameBuilder
                productSlug={product.slug}
                productName={product.name}
                studioImage={activeImage}
                studioAlt={product.alt}
                badge={product.badge}
                petName={petName}
                dates={dates}
                engravingNote={engravingNote}
                dimensions={activeDimensions}
                config={frameConfig}
                onChange={setFrameConfig}
                viewMode={heroViewMode}
                onViewModeChange={setHeroViewMode}
                section="stage"
                runtime={frameRuntime}
              />
            ) : (
              <EngravingStudio
                productSlug={product.slug}
                productName={product.name}
                studioImage={activeImage}
                studioAlt={product.alt}
                badge={product.badge}
                petName={petName}
                dates={dates}
                engravingNote={engravingNote}
                material={previewMaterial}
                shape={previewShape}
                dimensions={activeDimensions}
                letteringStyle={studioLetteringStyle}
                raisedFinish={studioRaisedFinish}
                onLetteringChange={(style, finish) => {
                  setStudioLetteringStyle(style);
                  setStudioRaisedFinish(finish);
                }}
                viewMode={heroViewMode}
                onViewModeChange={setHeroViewMode}
                section="stage"
                previewState={engravingState}
              />
            )}

            {gallery.length > 1 && (
              <div className="lp-pdp-thumbs" role="group" aria-label="Product gallery">
                {gallery.map((g) => (
                  <button
                    key={g.src}
                    type="button"
                    className={`lp-pdp-thumb-btn${heroViewMode === "photo" && activeImage === g.src ? " is-active" : ""
                      }`}
                    onClick={() => {
                      setActiveImage(g.src);
                      setHeroViewMode("photo");
                    }}
                    title={g.label}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img decoding="async" src={g.src} alt={g.label} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Purchase & Personalization Controls */}
          <div className="lp-pdp-buy">
            <h1 className="lp-pdp-title">{product.name}</h1>
            <div className="lp-pdp-price-row">
              <strong className="lp-pdp-price">${unitPrice}</strong>
              {product.meta && <span className="lp-pdp-meta">{product.meta}</span>}
            </div>
            <p className="lp-pdp-desc">{product.description}</p>

            <div className="card-needs lp-pdp-needs" aria-label="What you need for this keepsake">
              <span className="card-needs-label">What you need for this piece</span>
              <div className="card-needs-pills">
                {product.whatYouNeed.map((need) => (
                  <span key={need} className="card-need-pill">
                    {need}
                  </span>
                ))}
              </div>
            </div>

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

            {/* 2. Customize Layout, Lettering, Symbols, Fonts & Wrap */}
            <div className="lp-pdp-block">
              <div className="lp-pdp-block-label">
                <span>
                  {isModularFrame
                    ? "2. Customize frame, lettering & wrap"
                    : "2. Customize lettering, symbols & fonts"}
                </span>
              </div>
              {isModularFrame ? (
                <ModularFrameBuilder
                  productSlug={product.slug}
                  productName={product.name}
                  studioImage={activeImage}
                  studioAlt={product.alt}
                  badge={product.badge}
                  petName={petName}
                  dates={dates}
                  engravingNote={engravingNote}
                  dimensions={activeDimensions}
                  config={frameConfig}
                  onChange={setFrameConfig}
                  viewMode={heroViewMode}
                  onViewModeChange={setHeroViewMode}
                  section="controls"
                  runtime={frameRuntime}
                />
              ) : (
                <EngravingStudio
                  productSlug={product.slug}
                  productName={product.name}
                  studioImage={activeImage}
                  studioAlt={product.alt}
                  badge={product.badge}
                  petName={petName}
                  dates={dates}
                  engravingNote={engravingNote}
                  material={previewMaterial}
                  shape={previewShape}
                  dimensions={activeDimensions}
                  letteringStyle={studioLetteringStyle}
                  raisedFinish={studioRaisedFinish}
                  onLetteringChange={(style, finish) => {
                    setStudioLetteringStyle(style);
                    setStudioRaisedFinish(finish);
                  }}
                  viewMode={heroViewMode}
                  onViewModeChange={setHeroViewMode}
                  section="controls"
                  previewState={engravingState}
                />
              )}
              {process.env.NODE_ENV !== "production" &&
                isModularFrame &&
                activeDimensions?.widthMm &&
                activeDimensions?.heightMm && (
                  <LaserTestPanel
                    config={frameConfig}
                    widthMm={activeDimensions.widthMm}
                    heightMm={activeDimensions.heightMm}
                    clayDiscMm={activeDimensions.clayDiscMm}
                    vialPocket={vialPocket}
                    vialPocketOverride={vialPocketOverride}
                    photoAperture={photoAperture}
                    petName={petName}
                    dates={dates}
                    engravingNote={engravingNote}
                    photoUrl={frameRuntime.uploadedPhotoUrl}
                  />
                )}
            </div>

            {/* 3. Engraving Personalization */}
            <div className="lp-pdp-block">
              <div className="lp-pdp-block-label">
                <span>3. Engraving details</span>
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

            {/* 4. Optional Add-Ons */}
            {product.addons.length > 0 && (
              <div className="lp-pdp-block">
                <div className="lp-pdp-block-label">
                  <span>4. Optional add-ons</span>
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
                        <img decoding="async" src={imgSrc} alt="" className="lp-pdp-addon-thumb" />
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

              <div className="lp-pdp-save">
                <SavePieceButton slug={product.slug} name={product.name} image={product.image} />
                <span>No account, no email — it waits on this device until you are ready.</span>
              </div>

              <ArrivalEstimate />

              <ul className="lp-pdp-guarantee">
                <li>
                  <strong>Nothing is cut until you approve.</strong> Change the wording as many
                  times as you like — your deposit is refundable in full until then.
                </li>
                <li>
                  <strong>Free remake if the mistake is ours.</strong> Wrong text, a flaw in the
                  material, or damage in transit: we remake it or refund you, and we pay the
                  postage.
                </li>
                <li>
                  <strong>Made by hand in Schaumburg, Illinois.</strong> Wood, slate and stone vary
                  — that variation is the material, not a defect.
                </li>
              </ul>

              <p className="lp-pdp-turnaround">{product.turnaround}</p>
            </div>
          </div>
        </div>

        {/* Full-Width Materials, Languages & Fur Handling Details */}
        <div className="lp-pdp-craft-grid">
          <div className="lp-pdp-spec-box" style={{ marginTop: 0 }}>
            <h2>Exact materials &amp; finish</h2>
            <p>{product.materials}</p>

            <h3>What&rsquo;s included with every piece</h3>
            <ul className="lp-pdp-list">
              {product.whatsIncluded.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="lp-pdp-craft-notes">
            <div className="lp-pdp-lang-note" style={{ marginTop: 0 }}>
              <strong>Engraved in any language or alphabet</strong>
              <p>
                Spanish, Polish, Chinese, Japanese, Korean, Arabic, Hebrew, Cyrillic, accented
                names, or scanned handwriting — included at no extra charge and confirmed on your
                free proof.
              </p>
            </div>

            {needsFur && (
              <div className="lp-pdp-lang-note is-fur">
                <strong>What happens to the fur you send</strong>
                <p>
                  A lock about the thickness of a pencil is all we need. It is logged against
                  your order the day it arrives and kept in its own labeled sleeve on the bench
                  &mdash; never loose, never mixed with another order. It is only opened when
                  your piece is being assembled. We seal part of it behind glass inside the
                  keepsake and mail the rest back to you with the finished piece. We do not keep
                  what is left over and we do not throw any of it away. If that clipping is all
                  you have, say so on your order and we will set the recess to use as little as
                  possible.
                </p>
              </div>
            )}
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
                    <img decoding="async"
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
                      className="btn btn-sm lp-shop-card-view-btn"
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
