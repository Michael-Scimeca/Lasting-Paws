"use client";

import { useState } from "react";
import { getAddonImage } from "@/data/addons";
import { CATALOG_PRODUCTS, type CatalogProduct } from "@/data/catalog";
import type { IdeaCategory } from "@/data/ideas";
import { BlobAccent, BlobMaskedImage } from "./BlobMaskedImage";
import { StoryCalloutCard } from "./StoryCalloutCard";
import { PawLink } from "./PawTransitionProvider";
import { useLanguage } from "./LanguageProvider";
import { useCart } from "./CartProvider";
import { useStoreSettings } from "./StoreSettingsProvider";
import { addonsForVariant, isProductAvailable, priceText } from "@/lib/pricing";
import { quickAddLine } from "@/lib/quickAdd";
import type { TranslationKey } from "@/lib/i18n";

type CatalogFilter = "all" | IdeaCategory;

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
  item: CatalogProduct;
  idx: number;
  selectedAddons: string[];
  onToggleAddon: (productId: string, addonId: string) => void;
}) {
  const { t } = useLanguage();
  const { addItem } = useCart();
  const { settings } = useStoreSettings();
  const addons = addonsForVariant(item, item.variants[0]);
  const extraDollars = addons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const livePrice = priceText(item, settings, extraDollars);
  const productHref =
    selectedAddons.length > 0
      ? `/shop/${item.slug}?addons=${encodeURIComponent(selectedAddons.join(","))}`
      : `/shop/${item.slug}`;

  const handleQuickAdd = () => {
    const line = quickAddLine(item, settings, selectedAddons);
    if (line) addItem(line);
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
          {item.whatYouNeed.map((need) => (
            <span key={need} className="card-need-pill">
              {need}
            </span>
          ))}
        </div>
      </div>
      <p className="card-materials">
        <strong>{t("cat.materials")}</strong> {item.materials}
      </p>

      {addons.length > 0 && (
        <div className="card-addons" aria-label={`Optional add-ons for ${item.name}`}>
          <span className="card-addons-label">{t("cat.addons")}</span>
          <div className="card-addons-list">
            {addons.map((addon) => {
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
  const { settings } = useStoreSettings();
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

  const onSale = CATALOG_PRODUCTS.filter((p) => isProductAvailable(p.slug, settings));
  const visible = filter === "all" ? onSale : onSale.filter((item) => item.category === filter);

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
              {t(f.labelKey).replace("{n}", String(onSale.length))}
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
