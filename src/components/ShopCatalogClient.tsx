"use client";

import { useMemo, useState } from "react";
import { CATALOG_PRODUCTS, type CatalogProduct } from "@/data/catalog";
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

export function ShopCatalogClient() {
  const [filter, setFilter] = useState<ShopFilter>("all");
  const [query, setQuery] = useState("");
  const { addItem } = useCart();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((p) => {
      if (filter !== "all" && p.category !== filter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.materials.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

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

  return (
    <section style={{ paddingTop: 16, paddingBottom: 96 }}>
      <div className="wrap">
        <div className="lp-shop-head">
          <div>
            <h1 style={{ fontSize: "clamp(2.5rem, 5.2vw, 4.2rem)", marginBottom: 12 }}>
              Hand-engraved <span className="accent-gold">keepsakes</span>
            </h1>
            <p className="lede narrow" style={{ margin: 0 }}>
              Every piece is cut and laser-engraved in our Schaumburg, Illinois workshop — in any
              language or alphabet. You always approve a free scaled proof before anything is cut.
            </p>
          </div>
          <div className="lp-shop-trust">
            <div>
              <strong>Free Proof First</strong>
              <span>Sent within 24 hours</span>
            </div>
            <div>
              <strong>Free US Shipping $75+</strong>
              <span>Or free Schaumburg pickup</span>
            </div>
          </div>
        </div>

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
        </p>

        <div className="lp-shop-grid">
          {filtered.map((product) => (
            <article
              key={product.slug}
              className={`lp-shop-card${product.featured ? " is-featured" : ""}`}
            >
              <PawLink href={`/shop/${product.slug}`} className="lp-shop-img-link">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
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
              }}
            >
              Show all keepsakes
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
