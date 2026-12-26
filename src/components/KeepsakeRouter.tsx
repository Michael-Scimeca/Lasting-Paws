"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  CATALOG_PRODUCTS,
  getProductsForNeeds,
  type CatalogProduct,
  type NeedTag,
} from "@/data/catalog";
import { isProductAvailable } from "@/lib/pricing";
import { useStoreSettings } from "./StoreSettingsProvider";
import styles from "./keepsake-router.module.css";

interface NeedMeta {
  tag: NeedTag;
  label: string;
  hint: string;
  thumb: string;
}

const NEED_ITEMS: NeedMeta[] = [
  {
    tag: "clay",
    label: "Clay paw print",
    hint: "The clay disc from the clinic — we cut the recess to fit",
    thumb: "/images/paw-print-frame.webp",
  },
  {
    tag: "fur",
    label: "Lock of fur",
    hint: "A small clipping kept in a bag or envelope",
    thumb: "/images/ideas/paw-fur-window.webp",
  },
  {
    tag: "collar",
    label: "Collar, tags or leash",
    hint: "The collar or ID tag that came off",
    thumb: "/images/collar-holder-board.webp",
  },
  {
    tag: "photo",
    label: "Photographs",
    hint: "Any clear phone photo works",
    thumb: "/images/live-edge-plaque.webp",
  },
  {
    tag: "ink",
    label: "Ink paw or nose print",
    hint: "The paper card pressed at the clinic",
    thumb: "/images/ideas/actual-ink-paw-tag.webp",
  },
  {
    tag: "whiskers",
    label: "Shed whiskers",
    hint: "Collected cat whiskers",
    thumb: "/images/ideas/cat-whisker-box.webp",
  },
  {
    tag: "urn",
    label: "Existing urn or box",
    hint: "Including a crematory box — add an engraved plate",
    thumb: "/images/urn-box-plate.webp",
  },
  {
    tag: "nothing",
    label: "Just their name",
    hint: "Name & dates alone is enough to make something lasting",
    thumb: "/images/memorial-ornament.webp",
  },
];

interface Props {
  selected: NeedTag[];
  /** What is being filtered. The whole shop unless the page shows less. */
  products?: CatalogProduct[];
  /** Inline mode filters the grid below. Link mode sends them to /shop. */
  mode?: "inline" | "link";
  onChange?: (next: NeedTag[]) => void;
  heading?: string;
  intro?: string;
}

export function KeepsakeRouter({
  selected,
  products,
  mode = "inline",
  onChange,
  heading = "What you need or have",
  intro = "Tick everything you have and we'll put the keepsakes that can be made from it first.",
}: Props) {
  const router = useRouter();
  const { settings } = useStoreSettings();
  const shown = useMemo(
    () => products ?? CATALOG_PRODUCTS.filter((p) => isProductAvailable(p.slug, settings)),
    [products, settings],
  );

  const countsByTag = useMemo(() => {
    const map = {} as Record<NeedTag, number>;
    for (const item of NEED_ITEMS) {
      map[item.tag] = shown.filter((p) => p.needTags.includes(item.tag)).length;
    }
    return map;
  }, [shown]);

  const matchCount = useMemo(() => getProductsForNeeds(selected, shown).ready.length, [selected, shown]);

  const toggle = (tag: NeedTag) => {
    const next = selected.includes(tag)
      ? selected.filter((t) => t !== tag)
      : [...selected, tag];

    if (mode === "link") {
      router.push(next.length ? `/shop?have=${next.join(",")}` : "/shop");
      return;
    }
    onChange?.(next);
  };

  const clear = () => {
    if (mode === "link") {
      router.push("/shop");
      return;
    }
    onChange?.([]);
  };

  return (
    <section className={styles.panel} aria-labelledby="keepsake-router-heading">
      <div className={styles.headerRow}>
        <div>
          <h2 id="keepsake-router-heading" className={styles.heading}>
            {heading}
          </h2>
          <p className={styles.intro}>{intro}</p>
        </div>
        <div className={styles.statusBox}>
          <span className={styles.statusNum}>{matchCount}</span>
          <span className={styles.statusMeta}>
            {selected.length === 0 ? "All keepsakes" : "Can be made now"}
          </span>
          {selected.length > 0 && (
            <button type="button" className={styles.clearBtn} onClick={clear}>
              Clear
            </button>
          )}
        </div>
      </div>

      <div className={styles.grid} role="group" aria-label="What you need or have">
        {NEED_ITEMS.map((item) => {
          const active = selected.includes(item.tag);
          const n = countsByTag[item.tag];
          return (
            <button
              key={item.tag}
              type="button"
              className={`${styles.card}${active ? ` ${styles.isActive}` : ""}`}
              aria-pressed={active}
              onClick={() => toggle(item.tag)}
            >
              <span className={styles.media}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img decoding="async" src={item.thumb} alt="" className={styles.img} loading="lazy" />
                <span className={styles.pill}>
                  {n} {n === 1 ? "piece" : "pieces"}
                </span>
                <span className={styles.check} aria-hidden="true">
                  {active ? "✓" : "+"}
                </span>
              </span>
              <span className={styles.foot}>
                <strong>{item.label}</strong>
                <small>{item.hint}</small>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
