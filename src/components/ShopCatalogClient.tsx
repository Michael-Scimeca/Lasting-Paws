"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CATALOG_PRODUCTS,
  getProductsForNeeds,
  NEED_TAG_LABEL,
  type CatalogProduct,
  type NeedTag,
} from "@/data/catalog";
import { KeepsakeRouter } from "./KeepsakeRouter";
import { getSpecies, suitsSpecies, type SpeciesKey } from "@/data/species";
import type { IdeaCategory } from "@/data/ideas";
import { PawLink } from "./PawTransitionProvider";
import { useCart } from "./CartProvider";

type ShopFilter = "all" | IdeaCategory;

const SHOP_FILTERS: { id: ShopFilter; label: string }[] = [
  { id: "all", label: "All keepsakes" },
  { id: "fur", label: "Boxes, cases & fur" },
  { id: "paw", label: "Paw, nose & photo" },
  { id: "home", label: "Home, slate & garden" },
  { id: "gift", label: "Ornaments & carry keepsakes" },
];

const ALL_NEED_TAGS = new Set(Object.keys(NEED_TAG_LABEL) as NeedTag[]);

interface ShopCatalogProps {
  /** Narrows the catalogue to one animal, for the /keepsakes/<species> pages. */
  species?: SpeciesKey;
}

export function ShopCatalogClient({ species }: ShopCatalogProps = {}) {
  const speciesMeta = species ? getSpecies(species) : undefined;
  const [filter, setFilter] = useState<ShopFilter>("all");
  const [query, setQuery] = useState("");
  const { addItem } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();

  // What the family came home with, carried in the URL so the page is shareable
  // and a clinic card can link straight to the pieces that fit.
  const needs = useMemo<NeedTag[]>(() => {
    const raw = searchParams.get("have");
    if (!raw) return [];
    return raw
      .split(",")
      .map((t) => t.trim() as NeedTag)
      .filter((t) => ALL_NEED_TAGS.has(t));
  }, [searchParams]);

  const setNeeds = useCallback(
    (next: NeedTag[]) => {
      router.replace(next.length ? `/shop?have=${next.join(",")}` : "/shop", { scroll: false });
    },
    [router]
  );

  const matching = useMemo(() => {
    const byNeed = getProductsForNeeds(needs);
    return species ? byNeed.filter((p) => suitsSpecies(p.slug, species)) : byNeed;
  }, [needs, species]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return matching.filter((p) => {
      if (filter !== "all" && p.category !== filter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.materials.toLowerCase().includes(q)
      );
    });
  }, [matching, filter, query]);

  const handleQuickAdd = (product: CatalogProduct) => {
    const firstVariant = product.variants[0] ?? {
      id: "standard",
      label: "Standard Studio Finish",
      priceDelta: 0,
    };
    addItem({
      productSlug: product.slug,
      productName: product.name,
      image: product.image,
      variantId: firstVariant.id,
      variantLabel: firstVariant.label,
      unitPrice: product.basePrice + firstVariant.priceDelta,
      quantity: 1,
      addons: [],
      personalization: {
        petName: "",
        dates: "",
        engravingNote: "",
      },
    });
  };

  const renderHeadlineBlock = () => (
    <>
      <span className="lp-hero-eyebrow">Schaumburg, Illinois Workshop</span>
      <h1
        style={{
          fontSize: "clamp(2.35rem, 4.1vw, 4rem)",
          marginBottom: 14,
          color: "var(--on-bg)",
          lineHeight: 0.94,
        }}
      >
        {speciesMeta ? (
          <>
            Keepsakes for
            <br />
            <span style={{ color: "var(--yellow)" }}>
              {speciesMeta.label.toLowerCase()}
            </span>
          </>
        ) : (
          <>
            Hand-engraved
            <br />
            <span style={{ color: "var(--yellow)" }}>keepsakes</span>
          </>
        )}
      </h1>
      <p
        className="lede narrow"
        style={{
          margin: 0,
          maxWidth: "46ch",
        }}
      >
        {speciesMeta
          ? speciesMeta.intro
          : "Every piece is cut and laser-engraved in our workshop. Free scaled proof before anything is cut."}
      </p>
      {speciesMeta && <p className="lp-species-note">{speciesMeta.note}</p>}
    </>
  );

  const renderTrustBadges = () => (
    <div className="lp-shop-trust-inline">
      <div className="lp-trust-chip">
        <span className="lp-trust-gold">FREE</span>{" "}
        <span className="lp-trust-cream">PROOF FIRST</span>
      </div>
      <div className="lp-trust-chip">
        <span className="lp-trust-gold">FREE US SHIPPING</span>{" "}
        <span className="lp-trust-cream">$75+</span>
      </div>
    </div>
  );

  const WORKSHOP_MATERIALS = [
    {
      id: "walnut",
      name: "American Walnut",
      note: "Rich dark heirloom hardwood",
      image: "/images/materials/swatch-walnut.jpg",
      tone: "dark" as const,
    },
    {
      id: "maple",
      name: "Hard Maple",
      note: "Warm pale kiln-dried grain",
      image: "/images/materials/swatch-maple.jpg",
      tone: "light" as const,
    },
    {
      id: "birch",
      name: "Baltic Birch",
      note: "Precision stepped interior layers",
      image: "/images/materials/swatch-birch.jpg",
      tone: "light" as const,
    },
    {
      id: "slate",
      name: "Natural Slate",
      note: "Hand-cleft indoor & garden stone",
      image: "/images/materials/swatch-slate.jpg",
      tone: "dark" as const,
    },
  ];

  const activeMaterial = WORKSHOP_MATERIALS.find(
    (m) => query.trim().toLowerCase() === m.id
  )?.id ?? null;

  const toggleMaterialFilter = (matId: string) => {
    setQuery((prev) => (prev.trim().toLowerCase() === matId ? "" : matId));
  };

  const renderMaterialSwatches = (variant: "spine" | "inline" | "bar" | "tray" | "ribbon") => (
    <div
      className={`lp-mat-group lp-mat-${variant}`}
      role="group"
      aria-label="Filter keepsakes by workshop material"
    >
      {WORKSHOP_MATERIALS.map((m) => {
        const active = activeMaterial === m.id;
        return (
          <button
            key={m.id}
            type="button"
            className={`lp-mat-swatch lp-mat-tone-${m.tone}${active ? " is-active" : ""}`}
            aria-pressed={active}
            onClick={() => toggleMaterialFilter(m.id)}
            title={active ? `Clear ${m.name} filter` : `Show ${m.name} keepsakes`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img decoding="async" loading="lazy" src={m.image} alt="" className="lp-mat-img" />
            <span className="lp-mat-label-wrap">
              <strong className="lp-mat-name">{m.name}</strong>
              {(variant === "bar" || variant === "tray") && (
                <small className="lp-mat-note">{m.note}</small>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <section
        className="lp-hero-bleed-split lp-hero-mat-m2"
        aria-label="Hand-engraved keepsakes"
      >
        <div className="lp-hero-bleed-left lp-mat-m2-left">
          <div className="lp-hero-bleed-left-inner">
            {renderHeadlineBlock()}
            <div style={{ marginTop: 20 }}>{renderTrustBadges()}</div>
            <div className="lp-mat-subhead">
              <span>Materials you can choose</span>
              {activeMaterial && (
                <button
                  type="button"
                  className="lp-mat-clear"
                  onClick={() => setQuery("")}
                >
                  Showing {activeMaterial} · Clear
                </button>
              )}
            </div>
            {renderMaterialSwatches("inline")}
          </div>
        </div>
        <div className="lp-hero-bleed-right">
          <video
            className="lp-shop-video-bg"
            src="/videos/shop-hero.mp4?v=2"
            poster="/videos/shop-hero-poster.jpg?v=2"
            autoPlay
            muted
            playsInline
            preload="auto"
          />
        </div>
      </section>

      <section style={{ paddingTop: 28, paddingBottom: 96 }}>
        <div className="wrap">
          <KeepsakeRouter selected={needs} onChange={setNeeds} />

        <div className="lp-shop-toolbar">
          <div className="filters" role="group" aria-label="Filter keepsakes" style={{ margin: 0 }}>
            {SHOP_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className="pill-btn"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search walnut, slate, collar, fur..."
            aria-label="Search keepsakes"
            className="lp-shop-search"
          />
        </div>

        <p className="lp-shop-count">
          Showing <strong>{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "keepsake" : "keepsakes"}
          {needs.length > 0 && <> you can make from what you have</>}
        </p>

        <div className="lp-shop-grid">
          {filtered.map((product) => (
            <article
              key={product.slug}
              className={`lp-shop-card${product.featured ? " is-featured" : ""}`}
            >
              <PawLink href={`/shop/${product.slug}`} className="lp-shop-img-link">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img decoding="async"
                  src={product.image}
                  alt={product.alt}
                  className="lp-shop-img"
                  loading="lazy"
                />
                {product.badge && <span className="lp-shop-badge">{product.badge}</span>}
              </PawLink>

              <div className="lp-shop-card-body">
                <div className="lp-shop-card-top">
                  <PawLink href={`/shop/${product.slug}`} className="lp-shop-card-title">
                    {product.name}
                  </PawLink>
                  <span className="lp-shop-card-price">{product.priceDisplay}</span>
                </div>

                <p className="lp-shop-card-desc">{product.description}</p>
                <div className="card-needs" aria-label={`What you need for ${product.name}`}>
                  <span className="card-needs-label">What you need</span>
                  <div className="card-needs-pills">
                    {product.whatYouNeed.map((need) => (
                      <span key={need} className="card-need-pill">
                        {need}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="lp-shop-card-mat">
                  <strong>Materials:</strong> {product.materials}
                </p>

                <div className="lp-shop-card-actions">
                  <PawLink
                    href={`/shop/${product.slug}`}
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                  >
                    Customize &amp; buy
                  </PawLink>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleQuickAdd(product)}
                  >
                    Add to bag
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="lp-shop-empty">
            <p>No keepsakes matched &ldquo;{query}&rdquo;.</p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setFilter("all");
                setQuery("");
                setNeeds([]);
              }}
            >
              Show all keepsakes
            </button>
          </div>
        )}
      </div>
    </section>
    </>
  );
}
