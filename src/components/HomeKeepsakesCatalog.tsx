"use client";

import { useState } from "react";
import { KEEPSAKES } from "@/data/keepsakes";
import { IDEAS, IdeaCategory } from "@/data/ideas";
import { addToPriceString, getAddonImage, getAddonsForProduct, type ProductAddon } from "@/data/addons";
import { BlobAccent, BlobMaskedImage } from "./BlobMaskedImage";
import { StoryCalloutCard } from "./StoryCalloutCard";
import { PawLink } from "./PawTransitionProvider";
import { useLanguage } from "./LanguageProvider";
import { useCart } from "./CartProvider";
import { getProductBySlug, getWhatYouNeedForProduct } from "@/data/catalog";
import type { TranslationKey } from "@/lib/i18n";

type CatalogFilter = "all" | IdeaCategory;

interface UnifiedProduct {
  id: string;
  name: string;
  image: string;
  alt: string;
  description: string;
  meta: string;
  materials: string;
  price: string;
  cat: IdeaCategory;
  addons: ProductAddon[];
}

const CORE_CAT_MAP: Record<string, IdeaCategory> = {
  "fur-keepsake-box": "fur",
  "collar-holder-board": "home",
  "paw-print-frame": "paw",
  "live-edge-plaque": "paw",
  "memorial-ornament": "gift",
  "collar-tag-keychain": "gift",
  "slate-wall-plaque": "home",
  "urn-box-plate": "home",
};

const ALL_PRODUCTS: UnifiedProduct[] = [
  ...KEEPSAKES.map((k) => ({
    id: k.id,
    name: k.name,
    image: k.image,
    alt: k.alt,
    description: k.description,
    meta: k.meta,
    materials: k.materials,
    price: k.price,
    cat: CORE_CAT_MAP[k.id] ?? "paw",
    addons: getAddonsForProduct(k.id),
  })),
  ...IDEAS.map((idea) => ({
    id: idea.id,
    name: idea.title,
    image: idea.image,
    alt: idea.alt,
    description: idea.description,
    meta: "",
    materials: idea.materials,
    price: idea.price,
    cat: idea.cat,
    addons: getAddonsForProduct(idea.id),
  })),
];

const FILTERS: { id: CatalogFilter; labelKey: TranslationKey }[] = [
  { id: "all", labelKey: "cat.all" },
  { id: "fur", labelKey: "cat.fur" },
  { id: "paw", labelKey: "cat.paw" },
  { id: "home", labelKey: "cat.home" },
  { id: "gift", labelKey: "cat.gift" },
];

const ACCENT_CYCLE: BlobAccent[] = ["yellow", "cyan", "mint", "orange"];

function ProductCard({
  item,
  idx,
  selectedAddons,
  onToggleAddon,
}: {
  item: UnifiedProduct;
  idx: number;
  selectedAddons: string[];
  onToggleAddon: (productId: string, addonId: string) => void;
}) {
  const { t } = useLanguage();
  const { addItem } = useCart();
  const chosenAddons = item.addons.filter((a) => selectedAddons.includes(a.id));
  const extraDollars = chosenAddons.reduce((sum, a) => sum + a.price, 0);

  const livePrice = addToPriceString(item.price, extraDollars);
  const productHref =
    selectedAddons.length > 0
      ? `/shop/${encodeURIComponent(item.id)}?addons=${encodeURIComponent(selectedAddons.join(","))}`
      : `/shop/${encodeURIComponent(item.id)}`;

  const handleQuickAdd = () => {
    const catalogItem = getProductBySlug(item.id);
    const firstVariant = catalogItem?.variants[0] ?? {
      id: "standard",
      label: "Standard Studio Finish",
      priceDelta: 0,
    };
    const baseNum = catalogItem?.basePrice ?? (Number(item.price.match(/\$(\d+)/)?.[1]) || 45);
    addItem({
      productSlug: catalogItem?.slug ?? item.id,
      productName: item.name,
      image: item.image,
      variantId: firstVariant.id,
      variantLabel: firstVariant.label,
      unitPrice: baseNum + firstVariant.priceDelta + extraDollars,
      quantity: 1,
      addons: chosenAddons.map((a) => ({ id: a.id, label: a.label, price: a.price })),
      personalization: {
        petName: "",
        dates: "",
        engravingNote: "",
      },
    });
  };

  return (
    <article className="card">
      <PawLink href={productHref} style={{ display: "block", textDecoration: "none" }}>
        <BlobMaskedImage
          src={item.image}
          alt={item.alt}
          variant={(idx % 4) as 0 | 1 | 2 | 3}
          accent={ACCENT_CYCLE[idx % 4]}
          stripeColor={ACCENT_CYCLE[(idx + 1) % 4]}
        />
      </PawLink>
      <h3>
        <PawLink href={productHref} style={{ color: "inherit", textDecoration: "none" }}>
          {item.name}
        </PawLink>
      </h3>
      <p>{item.description}</p>
      {item.meta && <p className="meta">{item.meta}</p>}
      <div className="card-needs" aria-label={`What you need for ${item.name}`}>
        <span className="card-needs-label">What you need</span>
        <div className="card-needs-pills">
          {getWhatYouNeedForProduct(item.id).map((need) => (
            <span key={need} className="card-need-pill">
              {need}
            </span>
          ))}
        </div>
      </div>
      <p className="card-materials">
        <strong>{t("cat.materials")}</strong> {item.materials}
      </p>

      {item.addons.length > 0 && (
        <div className="card-addons" aria-label={`Optional add-ons for ${item.name}`}>
          <span className="card-addons-label">{t("cat.addons")}</span>
          <div className="card-addons-list">
            {item.addons.map((addon) => {
              const active = selectedAddons.includes(addon.id);
              const imgSrc = addon.image ?? getAddonImage(addon.id);
              return (
                <button
                  key={addon.id}
                  type="button"
                  className={`card-addon-btn${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => onToggleAddon(item.id, addon.id)}
                >
                  <span className="card-addon-name">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img decoding="async" src={imgSrc} alt="" className="card-addon-mini-thumb" loading="lazy" />
                    <i>{active ? "✓" : "+"}</i> {addon.label}
                  </span>
                  <span className="card-addon-price">+${addon.price}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: "auto", paddingTop: 12 }}>
        <div className="price" style={{ marginTop: 0, marginRight: "auto" }}>
          {livePrice}
        </div>
        <PawLink className="btn btn-ghost btn-sm" href={productHref}>
          View piece
        </PawLink>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleQuickAdd}>
          Add to bag
        </button>
      </div>
    </article>
  );
}

export function HomeKeepsakesCatalog() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<CatalogFilter>("all");
  const [pickedAddons, setPickedAddons] = useState<Record<string, string[]>>({});

  const toggleAddon = (productId: string, addonId: string) => {
    setPickedAddons((prev) => {
      const cur = prev[productId] ?? [];
      const next = cur.includes(addonId)
        ? cur.filter((id) => id !== addonId)
        : [...cur, addonId];
      return { ...prev, [productId]: next };
    });
  };

  const visible =
    filter === "all"
      ? ALL_PRODUCTS
      : ALL_PRODUCTS.filter((item) => item.cat === filter);

  return (
    <section id="keepsakes">
      <div className="wrap">
        <p className="eyebrow">{t("cat.eyebrow")}</p>
        <h2>
          One piece for <span className="accent-gold">everything you came home with</span>
        </h2>
        <p className="lede narrow" style={{ marginBottom: 28 }}>
          {t("cat.lede")}
        </p>

        {/* Interactive Category Filters */}
        <div
          className="filters"
          role="group"
          aria-label="Filter keepsakes by category"
          style={{ justifyContent: "flex-start", marginBottom: 34 }}
        >
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className="pill-btn"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {t(f.labelKey)}
            </button>
          ))}
        </div>

        {/* Unified 3-Column Flat Product Grid with Woven Gold Story Card */}
        <div className="grid cols-3">
          {visible.slice(0, 3).map((item, idx) => (
            <ProductCard
              key={item.id}
              item={item}
              idx={idx}
              selectedAddons={pickedAddons[item.id] ?? []}
              onToggleAddon={toggleAddon}
            />
          ))}

          {filter === "all" && <StoryCalloutCard />}

          {visible.slice(3).map((item, idx) => (
            <ProductCard
              key={item.id}
              item={item}
              idx={idx + 1}
              selectedAddons={pickedAddons[item.id] ?? []}
              onToggleAddon={toggleAddon}
            />
          ))}
        </div>

        <div className="addon-strip">
          <div>
            <h3>Engraved in any language</h3>
            <p style={{ marginTop: 6 }}>
              Every piece can be laser-engraved into wood, slate, leather, or metal in any language,
              alphabet, or accent — at no extra charge.
            </p>
            <p className="engraving-scripts" aria-label="Sample scripts we engrave">
              Español &middot; Polski &middot; 中文 &middot; 日本語 &middot; 한국어 &middot; العربية &middot; עברית &middot; हिन्दी &middot; Кириллица &middot; Ελληνικά
            </p>
          </div>
          <p>
            <strong>Type their name in your own language</strong> — we send a free scaled proof so
            you can verify every character and accent before we cut.{" "}
            <strong>Cats, horses, rabbits &amp; birds</strong> — same work, same prices.
          </p>
        </div>
      </div>
    </section>
  );
}
