"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { CatalogProduct, ProductVariant } from "@/data/catalog";
import { getAddonImage } from "@/data/addons";
import { WRAP_PAPERS, type WrapPaperId } from "@/data/wrap-papers";
import { useCart, type NewCartItem } from "./CartProvider";
import { PawLink, usePawTransition } from "./PawTransitionProvider";
import { useStoreSettings } from "./StoreSettingsProvider";
import { ArrivalEstimate } from "./ArrivalEstimate";
import {
  getPreviewMaterial,
  getPreviewShape,
  studioConfigFrom,
  useEngravingPreviewState,
  type EngravingPreviewState,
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
import { PetPhotoField } from "./PetPhotoField";
import { LaserTestPanel } from "./LaserTestPanel";
import { keepBagPhoto, keepDraftPhoto, loadDraftPhoto } from "@/lib/bagPhotos";
import { calculateDeposit } from "@/lib/deposit";
import { clearDraft, readDraft, writeDraft } from "@/lib/designDraft";
import { resolveProductDimensions } from "@/lib/dimensions";
import type { PlacedMm } from "@/lib/frameArrange";
import {
  addonsForVariant,
  basePriceOf,
  formatMoney,
  isProductAvailable,
  priceItem,
  priceText,
  roundCents,
  badgeText,
} from "@/lib/pricing";
import { MAX_QUANTITY } from "@/lib/orderItems";
import { elementsForProduct } from "@/data/product-elements";
import { depositRate } from "@/lib/publicSettings";
import { storeFacts } from "@/lib/storeFacts";
import { variantForBoard, woodsForVariant } from "@/lib/variantWoods";
import {
  isRaisedLetteringIncluded,
  type LetteringStyle,
  type RaisedLetterFinishId,
} from "@/data/lettering";

const IN_DEVELOPMENT = process.env.NODE_ENV !== "production";

/** Sample pets for the "Fill test pet" button, which only exists in development. */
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

/** A frame as it is first shown: the product's defaults in its option's woods. */
function startingFrame(product: CatalogProduct, variant?: ProductVariant): ModularFrameConfig {
  return {
    ...getModularFrameDefaults(product.slug),
    ...(woodsForVariant(variant?.label) ?? {}),
  };
}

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
  const { settings } = useStoreSettings();

  /* Search results and shopping assistants link to one size and finish
   * (?option=), and the page must open on the price they showed. */
  const linkedVariant = product.variants.find((v) => v.id === searchParams.get("option"));
  const [selectedVariantId, setSelectedVariantId] = useState(
    linkedVariant?.id ?? product.variants[0]?.id ?? "standard"
  );
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [petName, setPetName] = useState("");
  /** Said on purpose, so a forgotten name is never mistaken for a plain piece. */
  const [noName, setNoName] = useState(false);
  const [nameMissing, setNameMissing] = useState(false);
  const nameInput = useRef<HTMLInputElement | null>(null);
  const [dates, setDates] = useState("");
  const [engravingNote, setEngravingNote] = useState("");
  const [pawMeasurement, setPawMeasurement] = useState("");
  const isModularFrame = supportsModularFrameBuilder(product.slug);
  const [frameConfig, setFrameConfig] = useState<ModularFrameConfig>(() =>
    startingFrame(product, linkedVariant ?? product.variants[0])
  );
  const [studioLetteringStyle, setStudioLetteringStyle] = useState<LetteringStyle>(() =>
    isRaisedLetteringIncluded(product.slug) ? "raised" : "engraved"
  );
  const [studioRaisedFinish, setStudioRaisedFinish] = useState<RaisedLetterFinishId>("walnut");
  const [heroViewMode, setHeroViewMode] = useState<"builder" | "photo">("builder");
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(product.image);
  const [addedFlash, setAddedFlash] = useState(false);
  const [adding, setAdding] = useState(false);
  /** Said once under the buttons when the photo could not be kept. */
  const [bagNote, setBagNote] = useState<string | null>(null);
  const [wrapSignal, setWrapSignal] = useState(0);
  const [presetIdx, setPresetIdx] = useState(0);

  const frameRuntime = useModularFrameRuntime(wrapSignal);

  /** Puts a photo in the piece, or takes it out. */
  const placePhoto = (file: File | null) => {
    if (frameRuntime.uploadedPhotoUrl) URL.revokeObjectURL(frameRuntime.uploadedPhotoUrl);
    frameRuntime.setPhotoFile(file);
    frameRuntime.setUploadedPhotoUrl(file ? URL.createObjectURL(file) : null);
    if (file && isModularFrame) {
      setFrameConfig((prev) => ({ ...prev, showPhoto: true, customPhotoName: file.name }));
    }
  };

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
    setNoName(false);
    placePhoto(null);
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

  const studioState = useEngravingPreviewState(previewMaterial);

  /** Picks an option, and puts the piece in its woods if they differ. */
  const chooseVariant = (next: ProductVariant) => {
    const before = woodsForVariant(activeVariant?.label);
    const after = woodsForVariant(next.label);
    setSelectedVariantId(next.id);
    // A size change alone leaves the customer's own finishes as they set them.
    if (JSON.stringify(before) === JSON.stringify(after)) return;
    if (isModularFrame) {
      if (after) setFrameConfig((prev) => ({ ...prev, ...after }));
    } else {
      studioState.setBackerWood(null);
      studioState.setFrameWood(null);
    }
  };

  /** Solid walnut is an option with a price, so picking the wood picks it. */
  const followBoardWood = (boardWood: string) => {
    if (!activeVariant) return;
    const match = variantForBoard(product, activeVariant, boardWood);
    if (match.id !== activeVariant.id) setSelectedVariantId(match.id);
  };

  // One steady function: the builder listens to it from effects of its own.
  const onFrameChange = useRef<(next: ModularFrameConfig) => void>(() => {});
  onFrameChange.current = (next) => {
    if (next.backerWood !== frameConfig.backerWood) followBoardWood(next.backerWood);
    setFrameConfig(next);
  };
  const handleFrameChange = useCallback(
    (next: ModularFrameConfig) => onFrameChange.current(next),
    []
  );

  const engravingState: EngravingPreviewState = {
    ...studioState,
    setBackerWood: (wood) => {
      studioState.setBackerWood(wood);
      if (wood) followBoardWood(wood);
    },
  };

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

  const studioConfig = studioConfigFrom(studioState, studioLetteringStyle, studioRaisedFinish);
  /** The design as the order carries it: a frame's build, or everything else's lettering. */
  const design = isModularFrame ? { frameConfig } : { studioConfig };

  /** Add-ons this option doesn't already include, which is all that is offered. */
  const offeredAddons = useMemo(
    () => addonsForVariant(product, activeVariant),
    [product, activeVariant]
  );

  /* The same sum the server does when the order is placed, so the price on
   * the button is the price that is charged. */
  const priced = priceItem(
    {
      productSlug: product.slug,
      variantId: activeVariant?.id,
      addons: offeredAddons.filter((a) => selectedAddons.includes(a.id)),
      ...design,
    },
    settings
  );
  const basePrice = basePriceOf(product, settings);
  const unitPrice = priced?.unitPrice ?? basePrice;
  const orderPrice = roundCents(unitPrice * qty);
  const deposit = calculateDeposit(orderPrice, "deposit", depositRate(settings));
  const available = isProductAvailable(product.slug, settings);

  /* Measured off the preview while it is on screen. Looking at a gallery photo
   * takes the preview down, so the last measurement is kept with the design it
   * belongs to and only used if that design hasn't changed since. */
  const designKey = JSON.stringify([frameConfig, petName, dates, engravingNote, activeVariant?.id]);
  const lastPlaced = useRef<{ key: string; placed: PlacedMm } | null>(null);
  const measure = useCallback((): PlacedMm | undefined => {
    const placed = frameRuntime.measureRef.current?.();
    if (placed) {
      lastPlaced.current = { key: designKey, placed };
      return placed;
    }
    return lastPlaced.current?.key === designKey ? lastPlaced.current.placed : undefined;
  }, [designKey, frameRuntime.measureRef]);

  const showView = (mode: "builder" | "photo") => {
    if (mode === "photo") measure();
    setHeroViewMode(mode);
  };

  /* ── The design in progress, kept on this device ── */

  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const draft = readDraft(product.slug);
    if (!draft) return;
    if (!linkedVariant && product.variants.some((v) => v.id === draft.variantId)) {
      setSelectedVariantId(draft.variantId);
    }
    if (!searchParams.get("addons")) setSelectedAddons(draft.addons ?? []);
    setPetName(draft.petName ?? "");
    setDates(draft.dates ?? "");
    setEngravingNote(draft.engravingNote ?? "");
    setPawMeasurement(draft.pawMeasurement ?? "");
    if (draft.frameConfig) {
      const linkedWoods = linkedVariant && woodsForVariant(linkedVariant.label);
      setFrameConfig((prev) => ({ ...prev, ...draft.frameConfig, ...(linkedWoods ?? {}) }));
    }
    const wrap = WRAP_PAPERS.find((w) => w.id === draft.wrapPaperId);
    if (wrap) frameRuntime.setWrapPaperId(wrap.id as WrapPaperId);
    const st = draft.studioConfig;
    if (st) {
      setStudioLetteringStyle(st.letteringStyle);
      if (st.raisedFinish) setStudioRaisedFinish(st.raisedFinish);
      studioState.setFontId(st.fontId);
      studioState.setSymbolId(st.symbolId);
      studioState.setNameScale(st.nameScale);
      studioState.setSubScale(st.subScale);
      studioState.setSymbolScale(st.symbolScale);
      studioState.setFrameWood((st.frameWood as EngravingPreviewState["frameWood"]) ?? null);
      studioState.setBackerWood(
        linkedVariant ? null : ((st.backerWood as EngravingPreviewState["backerWood"]) ?? null)
      );
      studioState.setLetterSpacingOffset(st.letterSpacingOffset ?? 0);
      studioState.setSubLetterSpacingOffset(st.subLetterSpacingOffset ?? 0);
      studioState.setLineGapScale(st.lineGapScale ?? 100);
      studioState.setSymbolGap(st.symbolGap ?? 0);
      studioState.setSubGap(st.subGap ?? 0);
      studioState.setStrokeThickness(st.strokeThickness ?? 0);
      studioState.setTextCase(st.textCase ?? "auto");
      studioState.setVerticalNudge(st.verticalNudge ?? 0);
      studioState.setBurnDarkness(st.burnDarkness ?? 100);
    }
    void loadDraftPhoto(product.slug).then((file) => {
      if (!file) return;
      frameRuntime.setPhotoFile(file);
      frameRuntime.setUploadedPhotoUrl(URL.createObjectURL(file));
    });
    // Once per visit. The setters it calls never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Kept only once something has been changed, so looking at a piece doesn't
   * leave a design behind. */
  const draftBody = JSON.stringify({
    variantId: activeVariant?.id ?? "",
    addons: selectedAddons,
    petName,
    dates,
    engravingNote,
    pawMeasurement,
    ...design,
    wrapPaperId: isModularFrame ? frameRuntime.wrapPaperId : undefined,
  });
  const untouched = useRef<string | null>(null);
  useEffect(() => {
    if (untouched.current === null) {
      untouched.current = draftBody;
      return;
    }
    if (untouched.current === draftBody) return;
    const t = window.setTimeout(() => writeDraft(product.slug, JSON.parse(draftBody)), 400);
    return () => window.clearTimeout(t);
  }, [draftBody, product.slug]);

  const { photoFile } = frameRuntime;
  const keptPhoto = useRef<File | null>(null);
  useEffect(() => {
    if (photoFile === keptPhoto.current) return;
    keptPhoto.current = photoFile;
    void keepDraftPhoto(product.slug, photoFile);
  }, [photoFile, product.slug]);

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

  const words = {
    petName: petName.trim(),
    dates: dates.trim(),
    engravingNote: engravingNote.trim(),
    pawMeasurement: pawMeasurement.trim() || undefined,
  };

  const buildPayload = async (): Promise<NewCartItem> => {
    const placedMm = isModularFrame ? measure() : undefined;

    /* The photo is a file and the bag is text, so it is put beside the bag and
     * the line carries its name. */
    let photo: NewCartItem["photo"];
    setBagNote(null);
    if (photoFile && (!isModularFrame || frameConfig.showPhoto)) {
      photo = (await keepBagPhoto(photoFile, photoFile.name)) ?? undefined;
      if (!photo) {
        setBagNote(
          "This browser would not keep your photo. Please add it again at checkout, where you can attach files."
        );
      }
    }
    const wrap = WRAP_PAPERS.find((w) => w.id === frameRuntime.wrapPaperId);

    return {
      productSlug: product.slug,
      productName: product.name,
      image: product.image,
      variantId: activeVariant?.id ?? "standard",
      variantLabel: activeVariant?.label ?? "Standard Studio Edition",
      unitPrice,
      quantity: qty,
      addons: priced?.addons ?? [],
      personalization: {
        ...words,
        /* The build in words, for the bench. Never part of the engraving note,
         * which is burned as it stands. */
        ...(isModularFrame
          ? { buildSummary: formatModularFrameSummary(frameConfig), wrapPaper: wrap?.name }
          : {}),
        ...(photo ? { photoFileName: photo.name } : {}),
      },
      // The design itself. The receipt redraws it and the laser cuts from it.
      ...(isModularFrame ? { frameConfig: { ...frameConfig, placedMm } } : { studioConfig }),
      frameDimensions: activeDimensions,
      photo,
    };
  };

  const addDesign = async (openDrawer: boolean) => {
    setAdding(true);
    try {
      addItem(await buildPayload(), openDrawer);
      // It is in the bag now. Coming back starts a new one.
      clearDraft(product.slug);
      void keepDraftPhoto(product.slug, null);
      untouched.current = draftBody;
    } finally {
      setAdding(false);
    }
  };

  /** A memorial without a name is almost always a slip, so it has to be said. */
  const nameSettled = () => {
    if (petName.trim() || noName) return true;
    setNameMissing(true);
    nameInput.current?.focus();
    return false;
  };

  const handleAddToBag = async () => {
    if (!nameSettled()) return;
    await addDesign(true);
    if (isModularFrame && heroViewMode === "builder") {
      setWrapSignal((n) => n + 1);
    }
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1800);
  };

  const handleBuyNow = async () => {
    if (!nameSettled()) return;
    await addDesign(false);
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
                badge={badgeText(product, settings)}
                petName={petName}
                dates={dates}
                engravingNote={engravingNote}
                dimensions={activeDimensions}
                config={frameConfig}
                onChange={handleFrameChange}
                viewMode={heroViewMode}
                onViewModeChange={showView}
                section="stage"
                runtime={frameRuntime}
              />
            ) : (
              <EngravingStudio
                productSlug={product.slug}
                productName={product.name}
                studioImage={activeImage}
                studioAlt={product.alt}
                badge={badgeText(product, settings)}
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
                onViewModeChange={showView}
                section="stage"
                previewState={engravingState}
              />
            )}

            {!petName.trim() && !noName && heroViewMode === "builder" && (
              <p className="lp-upload-hint">
                The words in this picture are a sample. Yours appear as you type them.
              </p>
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
                      showView("photo");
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
              <strong className="lp-pdp-price">{formatMoney(unitPrice)}</strong>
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
                        aria-pressed={active}
                        onClick={() => chooseVariant(v)}
                      >
                        <div>
                          <strong>{v.label}</strong>
                          {v.note && <small>{v.note}</small>}
                        </div>
                        <span className="lp-pdp-variant-price">
                          {formatMoney(basePrice + v.priceDelta)}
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
                  {IN_DEVELOPMENT && (
                    <button type="button" className="lp-test-fill-btn" onClick={handleQuickFill}>
                      Fill test pet ({TEST_PET_PRESETS[presetIdx % TEST_PET_PRESETS.length].petName})
                    </button>
                  )}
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
                  <span>Pet&rsquo;s name to engrave *</span>
                  <input
                    ref={nameInput}
                    type="text"
                    name="petName"
                    required={!noName}
                    disabled={noName}
                    value={petName}
                    onChange={(e) => {
                      setPetName(e.target.value);
                      setNameMissing(false);
                    }}
                    {...(nameMissing ? { "aria-invalid": true, "aria-describedby": "pdp-name-error" } : {})}
                    placeholder="e.g. Biscuit, Luna, モチ, Реx..."
                    maxLength={120}
                  />
                </label>
                <label className="lp-field">
                  <span>Dates (optional)</span>
                  <input
                    type="text"
                    name="dates"
                    value={dates}
                    onChange={(e) => setDates(e.target.value)}
                    placeholder="e.g. 2011 – 2026"
                    maxLength={120}
                  />
                </label>
              </div>
              {nameMissing && (
                <p className="lp-checkout-error" id="pdp-name-error" role="alert">
                  Please type the name to engrave, or tick &ldquo;No name on this piece&rdquo;.
                </p>
              )}
              <label className="lp-gift-toggle" style={{ marginTop: 12 }}>
                <input
                  type="checkbox"
                  name="noName"
                  checked={noName}
                  onChange={(e) => {
                    setNoName(e.target.checked);
                    setNameMissing(false);
                    if (e.target.checked) setPetName("");
                  }}
                />
                <span>No name on this piece</span>
              </label>
              <label className="lp-field" style={{ marginTop: 12 }}>
                <span>Short line or quote to engrave (optional)</span>
                <textarea
                  rows={2}
                  name="engravingNote"
                  value={engravingNote}
                  onChange={(e) => setEngravingNote(e.target.value)}
                  placeholder="e.g. Good boy. Always."
                  maxLength={400}
                />
              </label>
              <label className="lp-field" style={{ marginTop: 12 }}>
                <span>Clay print size or special measurement (optional)</span>
                <input
                  type="text"
                  name="pawMeasurement"
                  value={pawMeasurement}
                  onChange={(e) => setPawMeasurement(e.target.value)}
                  placeholder="e.g. 3.75 inch clay disc (or we'll measure from a photo after checkout)"
                />
              </label>
              {elementsForProduct(product.slug).photo && (
                <PetPhotoField file={photoFile} onChange={placePhoto} />
              )}
            </div>

            {/* 3. Optional Add-Ons */}
            {offeredAddons.length > 0 && (
              <div className="lp-pdp-block">
                <div className="lp-pdp-block-label">
                  <span>3. Optional add-ons</span>
                </div>
                <div className="lp-pdp-addons">
                  {offeredAddons.map((addon) => {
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
                        <strong className="lp-pdp-addon-price">+{formatMoney(addon.price)}</strong>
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
                    onClick={() => setQty((n) => Math.min(MAX_QUANTITY, n + 1))}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => void handleAddToBag()}
                  disabled={adding || !available || !settings.acceptingOrders}
                >
                  {addedFlash
                    ? "Added to bag ✓"
                    : available
                      ? `Add to bag — ${formatMoney(orderPrice)}`
                      : "Not available right now"}
                </button>
              </div>

              <button
                type="button"
                className="btn btn-ghost"
                style={{ width: "100%", marginTop: 10 }}
                onClick={() => void handleBuyNow()}
                disabled={adding || !available || !settings.acceptingOrders}
              >
                {deposit.depositAmount > 0 && !settings.cardPayments
                  ? `Buy now — lock in with ${formatMoney(deposit.depositAmount)} deposit`
                  : "Buy now"}
              </button>
              {!settings.acceptingOrders && (
                <p className="lp-pdp-deposit-note" role="status">
                  {settings.pauseMessage}
                </p>
              )}
              {bagNote && (
                <p className="lp-pdp-deposit-note" role="status">
                  {bagNote}
                </p>
              )}
              {IN_DEVELOPMENT && isModularFrame && (
                <LaserTestPanel
                  item={{
                    productSlug: product.slug,
                    personalization: words,
                    frameConfig,
                    frameDimensions: activeDimensions,
                  }}
                  measure={measure}
                  photoUrl={frameRuntime.uploadedPhotoUrl}
                />
              )}

              {settings.cardPayments ? (
                <p className="lp-pdp-deposit-note">
                  <strong>You pay by card at checkout.</strong> Your scaled proof comes{" "}
                  {settings.proofTurnaround.toLowerCase()}, and you can cancel for a full refund any
                  time before you approve it.
                </p>
              ) : deposit.depositAmount > 0 ? (
                <p className="lp-pdp-deposit-note">
                  <strong>
                    {deposit.depositPercent}% deposit ({formatMoney(deposit.depositAmount)})
                  </strong>{" "}
                  holds your place in the workshop. Your scaled proof comes{" "}
                  {settings.proofTurnaround.toLowerCase()}. The remaining{" "}
                  <strong>{formatMoney(deposit.balanceDue)}</strong> is due only after you approve it
                  &mdash; 100% refundable before approval.
                </p>
              ) : (
                <p className="lp-pdp-deposit-note">
                  Your scaled proof comes {settings.proofTurnaround.toLowerCase()}, and nothing is
                  due until you approve it.
                </p>
              )}

              <div className="lp-pdp-save">
                <SavePieceButton slug={product.slug} name={product.name} image={product.image} />
                <span>No account, no email — your design waits on this device until you are ready.</span>
              </div>

              <ArrivalEstimate />

              <ul className="lp-pdp-guarantee">
                <li>
                  <strong>Nothing is cut until you approve.</strong> Change the wording as many
                  times as you like — what you have paid is refundable in full until then.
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

              <p className="lp-pdp-turnaround">{storeFacts(settings).turnaround}</p>
            </div>

            {/* The builder. Optional, so it waits until it is asked for. */}
            <details className="faq-item lp-pdp-block lp-pdp-custom">
              <summary>
                {isModularFrame ? "Customize the frame, lettering and wrap" : "Customize the lettering and symbol"}
              </summary>
              <p>Optional. Leave this closed and we lay it out for you, then show you the proof.</p>
              {isModularFrame ? (
                <ModularFrameBuilder
                  productSlug={product.slug}
                  productName={product.name}
                  studioImage={activeImage}
                  studioAlt={product.alt}
                  badge={badgeText(product, settings)}
                  petName={petName}
                  dates={dates}
                  engravingNote={engravingNote}
                  dimensions={activeDimensions}
                  config={frameConfig}
                  onChange={handleFrameChange}
                  viewMode={heroViewMode}
                  onViewModeChange={showView}
                  section="controls"
                  runtime={frameRuntime}
                />
              ) : (
                <EngravingStudio
                  productSlug={product.slug}
                  productName={product.name}
                  studioImage={activeImage}
                  studioAlt={product.alt}
                  badge={badgeText(product, settings)}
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
                  onViewModeChange={showView}
                  section="controls"
                  previewState={engravingState}
                />
              )}
            </details>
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
                      <span className="lp-shop-card-price">{priceText(item, settings)}</span>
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
