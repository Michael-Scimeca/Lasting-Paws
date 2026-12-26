"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  CATALOG_PRODUCTS,
  getProductsForNeeds,
  NEED_TAG_LABEL,
  shopMaterialsOf,
  stillNeeded,
  type CatalogProduct,
  type NeedTag,
  type ShopMaterial,
} from "@/data/catalog";
import { KeepsakeRouter } from "./KeepsakeRouter";
import { getSpecies, suitsSpecies, type SpeciesKey } from "@/data/species";
import type { IdeaCategory } from "@/data/ideas";
import { PawLink } from "./PawTransitionProvider";
import { badgeText, isProductAvailable, priceText } from "@/lib/pricing";
import { quickAddLine } from "@/lib/quickAdd";
import { shippingTag } from "@/lib/storeFacts";
import { useCart } from "./CartProvider";
import { useStoreSettings } from "./StoreSettingsProvider";

type ShopFilter = "all" | IdeaCategory;

const SHOP_FILTERS: { id: ShopFilter; label: string }[] = [
  { id: "all", label: "All keepsakes" },
  { id: "fur", label: "Boxes, cases & fur" },
  { id: "paw", label: "Paw, nose & photo" },
  { id: "home", label: "Home, slate & garden" },
  { id: "gift", label: "Ornaments & carry keepsakes" },
];

const ALL_NEED_TAGS = new Set(Object.keys(NEED_TAG_LABEL) as NeedTag[]);

const WORKSHOP_MATERIALS: { id: ShopMaterial; name: string; note: string; image: string; tone: "dark" | "light" }[] = [
  {
    id: "walnut",
    name: "American Walnut",
    note: "Rich dark heirloom hardwood",
    image: "/images/materials/swatch-walnut.jpg",
    tone: "dark",
  },
  {
    id: "maple",
    name: "Hard Maple",
    note: "Warm pale kiln-dried grain",
    image: "/images/materials/swatch-maple.jpg",
    tone: "light",
  },
  {
    id: "birch",
    name: "Baltic Birch",
    note: "Precision stepped interior layers",
    image: "/images/materials/swatch-birch.jpg",
    tone: "light",
  },
  {
    id: "slate",
    name: "Natural Slate",
    note: "Hand-cleft indoor & garden stone",
    image: "/images/materials/swatch-slate.jpg",
    tone: "dark",
  },
];

/** The same things in the middle of a sentence. */
const NEED_WORDS: Record<NeedTag, string> = {
  clay: "a clay paw print",
  ink: "an ink print",
  fur: "a lock of fur",
  collar: "their collar",
  whiskers: "shed whiskers",
  photo: "a photo",
  urn: "an urn or box",
  nothing: "their name",
};

interface ShopCatalogProps {
  /** Narrows the catalogue to one animal, for the /keepsakes/<species> pages. */
  species?: SpeciesKey;
}

/** The address of the grid as it stands, so it can be shared and come back to. */
function shopUrl(path: string, params: URLSearchParams, change: Record<string, string | null>): string {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(change)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  // Commas are fine in a query and far easier to read on a printed card.
  const query = next.toString().replace(/%2C/g, ",");
  return query ? `${path}?${query}` : path;
}

function describeNeeds(groups: NeedTag[][]): string {
  const parts = groups.map((choice) => choice.map((t) => NEED_WORDS[t]).join(" or "));
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
}

export function ShopCatalogClient({ species }: ShopCatalogProps = {}) {
  const speciesMeta = species ? getSpecies(species) : undefined;
  const { addItem } = useCart();
  const { settings } = useStoreSettings();
  const [shippingLead, shippingRest] = shippingTag(settings);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /* Everything the family picks is kept in the address, so the page can be
   * shared, a clinic card can link straight to the pieces that fit, and coming
   * back from a product shows the same list. */
  const setParams = useCallback(
    (change: Record<string, string | null>) => {
      const now = new URLSearchParams(window.location.search);
      window.history.replaceState(null, "", shopUrl(pathname, now, change));
    },
    [pathname],
  );

  const needs = useMemo<NeedTag[]>(
    () =>
      (searchParams.get("have") ?? "")
        .split(",")
        .map((t) => t.trim() as NeedTag)
        .filter((t) => ALL_NEED_TAGS.has(t)),
    [searchParams],
  );
  const setNeeds = useCallback((next: NeedTag[]) => setParams({ have: next.join(",") }), [setParams]);

  const filter = SHOP_FILTERS.find((f) => f.id === searchParams.get("type"))?.id ?? "all";
  const material = WORKSHOP_MATERIALS.find((m) => m.id === searchParams.get("in"));

  // The box keeps its own copy, because the address follows a moment later and
  // would pull the cursor about while someone types.
  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQueryText] = useState(urlQuery);
  const typed = useRef(urlQuery);
  useEffect(() => {
    const inAddress = new URLSearchParams(window.location.search).get("q") ?? "";
    if (inAddress === typed.current.trim() || inAddress === typed.current) return;
    typed.current = inAddress;
    setQueryText(inAddress);
  }, [urlQuery]);
  const setQuery = (text: string) => {
    typed.current = text;
    setQueryText(text);
    setParams({ q: text.trim() ? text : null });
  };

  const offered = useMemo(
    () =>
      CATALOG_PRODUCTS.filter(
        (p) => isProductAvailable(p.slug, settings) && (!species || suitsSpecies(p.slug, species)),
      ),
    [settings, species],
  );

  const { ready, almost } = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const wanted = (p: CatalogProduct) => {
      if (filter !== "all" && p.category !== filter) return false;
      if (material && !shopMaterialsOf(p).includes(material.id)) return false;
      const text = [p.name, p.description, p.materials, ...p.whatYouNeed].join(" ").toLowerCase();
      return words.every((w) => text.includes(w));
    };
    const found = getProductsForNeeds(needs, offered);
    return { ready: found.ready.filter(wanted), almost: found.almost.filter(wanted) };
  }, [offered, needs, filter, material, query]);
  const total = ready.length + almost.length;

  const showEverything = () => {
    typed.current = "";
    setQueryText("");
    window.history.replaceState(null, "", pathname);
  };

  const handleQuickAdd = (product: CatalogProduct) => {
    const line = quickAddLine(product, settings);
    if (line) addItem(line);
  };

  const videoRef = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    // The poster stands in for anyone who has asked their device for less motion.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const follow = () => {
      if (reduced.matches) videoRef.current?.pause();
      else videoRef.current?.play().catch(() => undefined);
    };
    follow();
    reduced.addEventListener("change", follow);
    return () => reduced.removeEventListener("change", follow);
  }, []);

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
        <span className="lp-trust-gold">{shippingLead}</span>{" "}
        <span className="lp-trust-cream">{shippingRest}</span>
      </div>
    </div>
  );

  const renderMaterialSwatches = (variant: "spine" | "inline" | "bar" | "tray" | "ribbon") => (
    <div
      className={`lp-mat-group lp-mat-${variant}`}
      role="group"
      aria-label="Filter keepsakes by workshop material"
    >
      {WORKSHOP_MATERIALS.map((m) => {
        const active = material?.id === m.id;
        return (
          <button
            key={m.id}
            type="button"
            className={`lp-mat-swatch lp-mat-tone-${m.tone}${active ? " is-active" : ""}`}
            aria-pressed={active}
            onClick={() => setParams({ in: active ? null : m.id })}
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

  const renderCard = (product: CatalogProduct) => {
    const badge = badgeText(product, settings);
    const missing = needs.length > 0 ? stillNeeded(product, needs) : [];
    return (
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
          {badge && <span className="lp-shop-badge">{badge}</span>}
        </PawLink>

        <div className="lp-shop-card-body">
          <div className="lp-shop-card-top">
            <PawLink href={`/shop/${product.slug}`} className="lp-shop-card-title">
              {product.name}
            </PawLink>
            <span className="lp-shop-card-price">{priceText(product, settings)}</span>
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
          {missing.length > 0 && (
            <p className="lp-shop-card-missing">
              You would also need {describeNeeds(missing)}.
            </p>
          )}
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
    );
  };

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
              {material && (
                <button
                  type="button"
                  className="lp-mat-clear"
                  onClick={() => setParams({ in: null })}
                >
                  Showing {material.name} · Clear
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
            ref={videoRef}
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      </section>

      <section style={{ paddingTop: 28, paddingBottom: 96 }}>
        <div className="wrap">
          <KeepsakeRouter selected={needs} products={offered} onChange={setNeeds} />

        <div className="lp-shop-toolbar">
          <div className="filters" role="group" aria-label="Filter keepsakes" style={{ margin: 0 }}>
            {SHOP_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className="pill-btn"
                aria-pressed={filter === f.id}
                onClick={() => setParams({ type: f.id === "all" ? null : f.id })}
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

        <p className="lp-shop-count" aria-live="polite">
          {needs.length > 0 ? (
            <>
              <strong>{ready.length}</strong> you can make from what you have
              {almost.length > 0 && (
                <>
                  , and <strong>{almost.length}</strong> that would need something more
                </>
              )}
            </>
          ) : (
            <>
              Showing <strong>{total}</strong> {total === 1 ? "keepsake" : "keepsakes"}
            </>
          )}
        </p>

        {ready.length > 0 && <div className="lp-shop-grid">{ready.map(renderCard)}</div>}

        {almost.length > 0 && (
          <>
            <h2 className="lp-shop-almost">These need something more</h2>
            <div className="lp-shop-grid">{almost.map(renderCard)}</div>
          </>
        )}

        {total === 0 && (
          <div className="lp-shop-empty">
            <p>
              {query.trim()
                ? `No keepsakes matched “${query.trim()}” with what you picked.`
                : "No keepsakes fit everything you picked."}
            </p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={showEverything}>
              Show all keepsakes
            </button>
          </div>
        )}
      </div>
    </section>
    </>
  );
}
