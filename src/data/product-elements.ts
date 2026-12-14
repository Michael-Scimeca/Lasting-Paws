/**
 * Which physical elements each product can actually carry.
 *
 * The builder used to run on eleven frame-and-box products and every other item fell back
 * to a static gallery. Now every product opens the same studio, which means the studio has
 * to know what each one is: a leather keychain has nowhere to put a collar, and a slate
 * coaster has no fur vial. Offering a toggle that cannot be built is worse than offering
 * none, so the controls are driven off this table.
 *
 * `surface: "flat"` is an engraved blank (plaque, tag, coaster, tile) and previews on the
 * material itself. `surface: "framed"` is a frame, shadow box or cabinet with an interior
 * to arrange, and previews in the frame with its elements laid out.
 *
 * This is the one place to change what a product offers. Anything not listed falls back to
 * a plain engraved blank, which is the safe assumption: name, dates and a symbol only.
 */

export type ProductSurface = "flat" | "framed";

export interface ProductElements {
  surface: ProductSurface;
  /** A clay paw recess or an engraved ink paw. */
  clay: boolean;
  /** A mounted photo opening, with its own frame style and finish. */
  photo: boolean;
  /** A slot that holds the actual collar. */
  collar: boolean;
  /** A corked vial or window holding fur or whiskers. */
  vial: boolean;
  /** Engraved name, dates and line. True for everything we make. */
  text: boolean;
}

const FLAT: ProductElements = {
  surface: "flat",
  clay: false,
  photo: false,
  collar: false,
  vial: false,
  text: true,
};

function flat(extra: Partial<ProductElements> = {}): ProductElements {
  return { ...FLAT, ...extra };
}

function framed(extra: Partial<ProductElements> = {}): ProductElements {
  return { surface: "framed", clay: true, photo: true, collar: true, vial: true, text: true, ...extra };
}

export const PRODUCT_ELEMENTS: Record<string, ProductElements> = {
  // ---- frames, shadow boxes and cabinets: an interior to arrange ----
  "the-keepsake-case": framed(),
  "scallop-photo-clay-collar-frame": framed(),
  "slotted-collar-vial-frame": framed(),
  "photo-collar-frame": framed({ vial: false }),
  "paw-print-frame": framed({ collar: false, vial: false }),
  "twin-paw-dual-photo-frame": framed({ vial: false }),
  "scrabble-tile-shadow-box": framed(),
  "laser-cut-keepsake-shadow-box": framed(),
  "hinged-glass-memorial-cabinet": framed(),
  "two-tier-memory-shelf": framed(),
  "desktop-photo-paw-easel": framed({ collar: false, vial: false }),
  "collar-holder-board": framed({ clay: false, vial: false }),
  "large-memory-chest": framed({ clay: false }),
  "fur-keepsake-box": framed({ clay: false, collar: false }),
  "cat-whisker-box": framed({ clay: false, collar: false }),
  "photo-memory-cube": framed({ clay: false, collar: false, vial: false }),
  "hardwood-photo-album": framed({ clay: false, collar: false, vial: false }),
  "paw-fur-window": framed({ collar: false, photo: false }),
  "breed-silhouette-fur-window": framed({ clay: false, collar: false, photo: false }),
  "fur-vial-stand": framed({ clay: false, collar: false, photo: false }),

  // ---- engraved blanks: the material itself is the piece ----
  "slate-wall-plaque": flat({ clay: true, photo: true }),
  "slate-portrait-plaque": flat({ photo: true }),
  "live-edge-plaque": flat({ photo: true }),
  "portrait-magnet-tile": flat({ photo: true }),
  "clinic-remembrance-plaque": flat(),
  "silhouette-wall-sign": flat(),
  "nose-print-disc": flat({ clay: true }),
  "actual-ink-paw-tag": flat({ clay: true }),
  "slate-coaster-set": flat({ clay: true }),
  "collar-tag-valet-tray": flat({ clay: true }),
  "slate-garden-stake": flat({ clay: true }),
  "plant-pot-marker": flat(),
  "memorial-ornament": flat(),
  "collar-tag-keychain": flat(),
  "leather-keychain": flat(),
  "leather-memorial-cuff": flat(),
  "urn-box-plate": flat(),
  "tea-light-holder": flat(),
  "bookmark-token-set": flat(),
  "wind-chime-sail": flat(),
  "window-suncatcher": flat(),
};

export function elementsForProduct(slug: string): ProductElements {
  return PRODUCT_ELEMENTS[slug] ?? FLAT;
}

/** How many physical elements a product can swap, ignoring the engraving everything has. */
export function optionalElementCount(el: ProductElements): number {
  return [el.clay, el.photo, el.collar, el.vial].filter(Boolean).length;
}
