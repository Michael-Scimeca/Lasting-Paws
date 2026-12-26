import { KEEPSAKES } from "./keepsakes";
import { IDEAS, type IdeaCategory } from "./ideas";
import { getAddonsForProduct, type ProductAddon } from "./addons";
import {
  PRODUCT_SIZE_DEFAULTS,
  type ProductSizeSpec,
} from "@/lib/dimensions";

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
  note?: string;
  size: ProductSizeSpec;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  image: string;
  alt: string;
  description: string;
  meta: string;
  materials: string;
  basePrice: number;
  priceDisplay: string;
  category: IdeaCategory;
  featured?: boolean;
  badge?: string;
  defaultSize: ProductSizeSpec;
  variants: ProductVariant[];
  addons: ProductAddon[];
  whatsIncluded: string[];
  whatYouNeed: string[];
  needTags: NeedTag[];
}

const PRODUCT_NEEDS_MAP: Record<string, string[]> = {
  "the-keepsake-case": [
    "Clay paw print (photo next to ruler)",
    "Lock of fur",
    "Collar",
    "Name & dates",
  ],
  "fur-keepsake-box": ["Lock of fur", "Portrait photo (optional)", "Name & dates"],
  "collar-holder-board": ["Their collar", "Name & dates (nothing to mail)"],
  "paw-print-frame": ["Clay paw print measurement (or photo next to ruler)", "Name & dates"],
  "live-edge-plaque": ["Clear daylight photo", "Name & dates (nothing to mail)"],
  "memorial-ornament": ["Name & dates", "Paw photo (optional · nothing to mail)"],
  "collar-tag-keychain": ["Name & dates", "Old tag photo (optional · nothing to mail)"],
  "slate-wall-plaque": ["Clear photo or paw print", "Name & dates (nothing to mail)"],
  "urn-box-plate": ["Urn or box measurements", "Name & dates (nothing to mail)"],
  "fur-vial-stand": ["Lock of fur", "Name & dates"],
  "photo-collar-frame": ["Their collar", "4×6″ printed photo", "Name & dates"],
  "nose-print-disc": ["Close-up nose photo", "Name & dates (nothing to mail)"],
  "paw-fur-window": ["Lock of fur", "Name & dates"],
  "leather-keychain": ["Name & dates only (nothing to mail)"],
  "cat-whisker-box": ["Shed cat whiskers", "Name & dates"],
  "desktop-photo-paw-easel": ["Clay paw print measurement", "4×4″ photo", "Name & dates"],
  "slate-portrait-plaque": ["Clear portrait photo", "Name & dates (nothing to mail)"],
  "silhouette-wall-sign": ["Breed or side-profile photo", "Name & dates (nothing to mail)"],
  "portrait-magnet-tile": ["Clear photo", "Name & dates (nothing to mail)"],
  "tea-light-holder": ["Name & dates only (nothing to mail)"],
  "bookmark-token-set": ["Name & dates only (nothing to mail)"],
  "wind-chime-sail": ["Name, dates & short line (nothing to mail)"],
  "slate-garden-stake": ["Name & dates", "Photo or paw (optional · nothing to mail)"],
  "hardwood-photo-album": ["Name & dates", "Printed photos you add at home"],
  "slate-coaster-set": ["Clear photo or ink paw print", "Name (nothing to mail)"],
  "photo-memory-cube": ["Collar, tags or fur to keep inside", "Favorite photos & name"],
  "window-suncatcher": ["Pet type / breed", "Name & dates (nothing to mail)"],
  "leather-memorial-cuff": ["Wrist size", "Name & dates (nothing to mail)"],
  "large-memory-chest": ["Collar, leash, toy or clay print", "Portrait photo & name"],
  "plant-pot-marker": ["Name & dates only (nothing to mail)"],
  "actual-ink-paw-tag": ["Photo or scan of ink paw card", "Name & dates (nothing to mail)"],
  "collar-tag-valet-tray": ["Collar tags or keys to keep in tray", "Name & dates"],
  "clinic-remembrance-plaque": ["Clinic name & pet names (nothing to mail)"],
  "breed-silhouette-fur-window": ["Lock of fur", "Pet breed or side-profile photo", "Name & dates"],
  "hinged-glass-memorial-cabinet": [
    "Clay paw print (photo next to ruler)",
    "Their collar",
    "Lock of fur",
    "Square photo & name",
  ],
  "two-tier-memory-shelf": [
    "Collar, bandana or favorite toy",
    "Clay paw print & fur (optional)",
    "Printed photo & name",
  ],
  "slotted-collar-vial-frame": ["Their collar", "Lock of fur", "4×6″ printed photo", "Name & dates"],
  "twin-paw-dual-photo-frame": ["Clay paw print(s) measurement", "Two square photos", "Name & dates"],
  "scrabble-tile-shadow-box": ["Their collar", "Lock of fur", "Square photo", "Name & quote"],
  "laser-cut-keepsake-shadow-box": ["Their collar", "Lock of fur", "4×5″ photo", "Name, dates & quote"],
  "scallop-photo-clay-collar-frame": [
    "Clay paw print (photo next to ruler)",
    "Their collar",
    "Square photo",
    "Name & dates",
  ],
};

export function getWhatYouNeedForProduct(slug: string): string[] {
  const clean = slug.replace(/^idea-/, "").toLowerCase();
  if (clean === "case-8x10" || clean === "case-10x12") {
    return PRODUCT_NEEDS_MAP["the-keepsake-case"];
  }
  return PRODUCT_NEEDS_MAP[clean] ?? ["Name & dates"];
}

/** What a family actually came home with — used by the keepsake router. */
export type NeedTag =
  | "clay"
  | "ink"
  | "fur"
  | "collar"
  | "whiskers"
  | "photo"
  | "urn"
  | "nothing";

export const NEED_TAG_LABEL: Record<NeedTag, string> = {
  clay: "A clay paw print from the clinic",
  ink: "An ink paw or nose print",
  fur: "A lock of fur",
  collar: "Their collar, tags or leash",
  whiskers: "Shed whiskers",
  photo: "Photographs",
  urn: "An urn or box I already have",
  nothing: "Nothing but their name",
};

/**
 * Explicit mapping from product slug to the "What did you come home with?"
 * router tags so every selection returns only pieces that genuinely fit.
 */
const PRODUCT_NEED_TAGS_MAP: Record<string, NeedTag[]> = {
  "the-keepsake-case": ["clay", "fur", "collar"],
  "fur-keepsake-box": ["fur", "photo"],
  "collar-holder-board": ["collar"],
  "paw-print-frame": ["clay"],
  "live-edge-plaque": ["photo"],
  "memorial-ornament": ["nothing", "ink", "photo"],
  "collar-tag-keychain": ["nothing", "collar"],
  "slate-wall-plaque": ["photo", "ink"],
  "urn-box-plate": ["urn"],
  "fur-vial-stand": ["fur"],
  "photo-collar-frame": ["collar", "photo"],
  "nose-print-disc": ["ink", "photo"],
  "paw-fur-window": ["fur"],
  "leather-keychain": ["nothing"],
  "cat-whisker-box": ["whiskers"],
  "desktop-photo-paw-easel": ["clay", "photo"],
  "slate-portrait-plaque": ["photo"],
  "silhouette-wall-sign": ["photo", "nothing"],
  "portrait-magnet-tile": ["photo"],
  "tea-light-holder": ["nothing"],
  "bookmark-token-set": ["nothing"],
  "wind-chime-sail": ["nothing"],
  "slate-garden-stake": ["nothing", "photo", "ink"],
  "hardwood-photo-album": ["photo"],
  "slate-coaster-set": ["photo", "ink"],
  "photo-memory-cube": ["collar", "fur", "photo"],
  "window-suncatcher": ["nothing"],
  "leather-memorial-cuff": ["nothing"],
  "large-memory-chest": ["collar", "clay", "fur", "photo"],
  "plant-pot-marker": ["nothing"],
  "actual-ink-paw-tag": ["ink"],
  "collar-tag-valet-tray": ["collar", "nothing"],
  "clinic-remembrance-plaque": ["nothing"],
  "breed-silhouette-fur-window": ["fur", "photo"],
  "hinged-glass-memorial-cabinet": ["clay", "collar", "fur", "photo"],
  "two-tier-memory-shelf": ["collar", "clay", "fur", "photo"],
  "slotted-collar-vial-frame": ["collar", "fur", "photo"],
  "twin-paw-dual-photo-frame": ["clay", "photo"],
  "scrabble-tile-shadow-box": ["collar", "fur", "photo"],
  "laser-cut-keepsake-shadow-box": ["collar", "fur", "photo"],
  "scallop-photo-clay-collar-frame": ["clay", "collar", "photo"],
};

export function getNeedTagsForProduct(slug: string): NeedTag[] {
  const clean = slug.replace(/^idea-/, "").toLowerCase();
  if (clean === "case-8x10" || clean === "case-10x12") {
    return PRODUCT_NEED_TAGS_MAP["the-keepsake-case"];
  }
  return PRODUCT_NEED_TAGS_MAP[clean] ?? ["nothing"];
}

const CORE_CAT_MAP: Record<string, IdeaCategory> = {
  "the-keepsake-case": "fur",
  "fur-keepsake-box": "fur",
  "collar-holder-board": "home",
  "paw-print-frame": "paw",
  "live-edge-plaque": "paw",
  "memorial-ornament": "gift",
  "collar-tag-keychain": "gift",
  "slate-wall-plaque": "home",
  "urn-box-plate": "home",
};

const PRODUCT_VARIANTS_MAP: Record<string, ProductVariant[]> = {
  // ─── Flagship + 8 Core Keepsakes ───
  "the-keepsake-case": [
    {
      id: "8x10-maple",
      label: "8×10″ — Hard Maple & Birch",
      priceDelta: 0,
      note: "Portrait · Best for cats & small–medium dogs",
      size: { widthIn: 8, heightIn: 10, depthIn: 1.75, shape: "portrait", clayDiscIn: 3.75 },
    },
    {
      id: "8x10-walnut",
      label: "8×10″ — Solid American Walnut",
      priceDelta: 18,
      note: "Portrait · Rich dark heirloom grain",
      size: { widthIn: 8, heightIn: 10, depthIn: 1.75, shape: "portrait", clayDiscIn: 3.75 },
    },
    {
      id: "10x12-maple",
      label: "10×12″ — Hard Maple & Birch",
      priceDelta: 25,
      note: "Portrait · Best for large dog collars & prints",
      size: { widthIn: 10, heightIn: 12, depthIn: 1.75, shape: "portrait", clayDiscIn: 4.25 },
    },
    {
      id: "10x12-walnut",
      label: "10×12″ — Solid American Walnut",
      priceDelta: 45,
      note: "Portrait · Large heirloom display frame",
      size: { widthIn: 10, heightIn: 12, depthIn: 1.75, shape: "portrait", clayDiscIn: 4.25 },
    },
  ],
  "fur-keepsake-box": [
    {
      id: "4x4-birch",
      label: "4×4″ — Baltic Birch",
      priceDelta: 0,
      note: "Square lidded box (3″ deep)",
      size: { widthIn: 4, heightIn: 4, depthIn: 3, shape: "square" },
    },
    {
      id: "5x5-birch",
      label: "5×5″ — Baltic Birch",
      priceDelta: 10,
      note: "Larger square box (3.5″ deep)",
      size: { widthIn: 5, heightIn: 5, depthIn: 3.5, shape: "square" },
    },
    {
      id: "4x4-walnut",
      label: "4×4″ — Solid Walnut",
      priceDelta: 12,
      note: "Square lidded box (3″ deep)",
      size: { widthIn: 4, heightIn: 4, depthIn: 3, shape: "square" },
    },
    {
      id: "5x5-walnut",
      label: "5×5″ — Solid Walnut",
      priceDelta: 22,
      note: "Larger square box (3.5″ deep)",
      size: { widthIn: 5, heightIn: 5, depthIn: 3.5, shape: "square" },
    },
  ],
  "collar-holder-board": [
    {
      id: "6x8-walnut",
      label: "6×8″ — Walnut & Birch Inset",
      priceDelta: 0,
      note: "Portrait wall board · Shown in studio photo",
      size: { widthIn: 6, heightIn: 8, depthIn: 0.5, shape: "portrait" },
    },
    {
      id: "6x8-maple",
      label: "6×8″ — Hard Maple & Walnut Inset",
      priceDelta: 0,
      note: "Portrait wall board · Pale maple face",
      size: { widthIn: 6, heightIn: 8, depthIn: 0.5, shape: "portrait" },
    },
    {
      id: "8x10-walnut",
      label: "8×10″ — Large Walnut & Birch Inset",
      priceDelta: 18,
      note: "Portrait · Best for wide/large collars",
      size: { widthIn: 8, heightIn: 10, depthIn: 0.5, shape: "portrait" },
    },
  ],
  "paw-print-frame": [
    {
      id: "standard-walnut",
      label: "7×7″ Standard (up to 3.75″ clay disc) — Walnut",
      priceDelta: 0,
      note: "Square shadow frame",
      size: { widthIn: 7, heightIn: 7, depthIn: 1.5, shape: "square", clayDiscIn: 3.75 },
    },
    {
      id: "large-walnut",
      label: "8.5×8.5″ Large (up to 5″ clay disc) — Walnut",
      priceDelta: 10,
      note: "Square shadow frame for large breeds",
      size: { widthIn: 8.5, heightIn: 8.5, depthIn: 1.5, shape: "square", clayDiscIn: 5 },
    },
  ],
  "live-edge-plaque": [
    {
      id: "6x8-basswood",
      label: "6×8″ Live-Edge Slab",
      priceDelta: 0,
      note: "Portrait natural bark slab",
      size: { widthIn: 6, heightIn: 8, depthIn: 0.75, shape: "portrait" },
    },
    {
      id: "8x10-basswood",
      label: "8×10″ Live-Edge Slab",
      priceDelta: 20,
      note: "Large portrait natural bark slab",
      size: { widthIn: 8, heightIn: 10, depthIn: 0.75, shape: "portrait" },
    },
  ],
  "memorial-ornament": [
    {
      id: "single",
      label: "Single 3″ Ø Birch Ornament",
      priceDelta: 0,
      note: "Round birch disc with jute loop",
      size: { widthIn: 3, heightIn: 3, depthIn: 0.2, shape: "round" },
    },
    {
      id: "three-pack",
      label: "Family 3-Pack (3 × 3″ Ø Ornaments)",
      priceDelta: 27,
      note: "Save $9 · 3 matching 3″ round discs",
      size: { widthIn: 3, heightIn: 3, depthIn: 0.2, shape: "round" },
    },
  ],
  "collar-tag-keychain": [
    {
      id: "round-black",
      label: "1.25″ Ø Round — Matte Black",
      priceDelta: 0,
      size: { widthIn: 1.25, heightIn: 1.25, depthIn: 0.06, shape: "round" },
    },
    {
      id: "round-slate",
      label: "1.25″ Ø Round — Slate Gray",
      priceDelta: 0,
      size: { widthIn: 1.25, heightIn: 1.25, depthIn: 0.06, shape: "round" },
    },
    {
      id: "round-green",
      label: "1.25″ Ø Round — Deep Forest Green",
      priceDelta: 0,
      size: { widthIn: 1.25, heightIn: 1.25, depthIn: 0.06, shape: "round" },
    },
    {
      id: "bone-black",
      label: "1.5×1″ Bone Shape — Matte Black",
      priceDelta: 0,
      size: { widthIn: 1.5, heightIn: 1, depthIn: 0.06, shape: "landscape" },
    },
    {
      id: "heart-black",
      label: "1.25×1.25″ Heart Shape — Matte Black",
      priceDelta: 0,
      size: { widthIn: 1.25, heightIn: 1.25, depthIn: 0.06, shape: "square" },
    },
  ],
  "slate-wall-plaque": [
    {
      id: "5x7-slate",
      label: "5×7″ Natural Cleft Slate",
      priceDelta: 0,
      note: "Portrait natural chipped stone",
      size: { widthIn: 5, heightIn: 7, depthIn: 0.38, shape: "portrait" },
    },
    {
      id: "8x10-slate",
      label: "8×10″ Natural Cleft Slate",
      priceDelta: 18,
      note: "Large portrait natural stone",
      size: { widthIn: 8, heightIn: 10, depthIn: 0.38, shape: "portrait" },
    },
  ],
  "urn-box-plate": [
    {
      id: "aluminum-black",
      label: "3.5×1.5″ Matte Black Aluminum",
      priceDelta: 0,
      note: "Wide nameplate · Custom sizing available",
      size: { widthIn: 3.5, heightIn: 1.5, depthIn: 0.04, shape: "wide" },
    },
    {
      id: "aluminum-bronze",
      label: "3.5×1.5″ Brushed Bronze Aluminum",
      priceDelta: 0,
      note: "Wide nameplate · Custom sizing available",
      size: { widthIn: 3.5, heightIn: 1.5, depthIn: 0.04, shape: "wide" },
    },
    {
      id: "natural-slate",
      label: "4.5×2″ Natural Cleft Slate Plate",
      priceDelta: 9,
      note: "Larger 1/4″ stone urn nameplate",
      size: { widthIn: 4.5, heightIn: 2, depthIn: 0.25, shape: "wide" },
    },
  ],

  // ─── 32 Studio Keepsakes (Exact physical shapes & sizes) ───
  "fur-vial-stand": [
    {
      id: "5.5x4-birch",
      label: "5.5×4″ — Birch & Walnut Stand",
      priceDelta: 0,
      size: { widthIn: 5.5, heightIn: 4, depthIn: 1.75, shape: "landscape" },
    },
    {
      id: "6.5x4.5-walnut",
      label: "6.5×4.5″ — Solid Walnut Stand",
      priceDelta: 12,
      size: { widthIn: 6.5, heightIn: 4.5, depthIn: 1.75, shape: "landscape" },
    },
  ],
  "photo-collar-frame": [
    {
      id: "10x8-birch",
      label: "10×8″ — Walnut & Birch Frame",
      priceDelta: 0,
      note: "Landscape · Fits 4×6″ photo + collar",
      size: { widthIn: 10, heightIn: 8, depthIn: 1.25, shape: "landscape" },
    },
    {
      id: "12x9-walnut",
      label: "12×9″ — Large Solid Walnut Frame",
      priceDelta: 18,
      note: "Landscape · Fits 5×7″ photo + wide collar",
      size: { widthIn: 12, heightIn: 9, depthIn: 1.25, shape: "landscape" },
    },
  ],
  "nose-print-disc": [
    {
      id: "3.5-maple",
      label: "3.5″ Ø — Hard Maple Disc + Stand",
      priceDelta: 0,
      size: { widthIn: 3.5, heightIn: 3.5, depthIn: 0.25, shape: "round" },
    },
    {
      id: "4.5-walnut",
      label: "4.5″ Ø — Large Walnut Disc + Stand",
      priceDelta: 12,
      size: { widthIn: 4.5, heightIn: 4.5, depthIn: 0.25, shape: "round" },
    },
  ],
  "paw-fur-window": [
    {
      id: "6x6-birch",
      label: "6×6″ — Baltic Birch & Walnut",
      priceDelta: 0,
      size: { widthIn: 6, heightIn: 6, depthIn: 0.65, shape: "square" },
    },
    {
      id: "7.5x7.5-walnut",
      label: "7.5×7.5″ — Large Heirloom Walnut",
      priceDelta: 14,
      size: { widthIn: 7.5, heightIn: 7.5, depthIn: 0.65, shape: "square" },
    },
  ],
  "leather-keychain": [
    {
      id: "2.75x1.25-tan",
      label: "2.75×1.25″ — Saddle-Tan Bridle Leather",
      priceDelta: 0,
      size: { widthIn: 2.75, heightIn: 1.25, depthIn: 0.13, shape: "wide" },
    },
    {
      id: "3.25x1.5-tan",
      label: "3.25×1.5″ — Large Saddle-Tan Tag",
      priceDelta: 6,
      size: { widthIn: 3.25, heightIn: 1.5, depthIn: 0.13, shape: "wide" },
    },
  ],
  "cat-whisker-box": [
    {
      id: "5.5x2.5-birch",
      label: "5.5×2.5″ — Birch & Walnut Box",
      priceDelta: 0,
      note: "Wide slim box (1.5″ deep) for full-length whiskers",
      size: { widthIn: 5.5, heightIn: 2.5, depthIn: 1.5, shape: "wide" },
    },
    {
      id: "6.5x3-walnut",
      label: "6.5×3″ — Solid Walnut Box",
      priceDelta: 12,
      note: "Extra-long box for Maine Coon / long whiskers",
      size: { widthIn: 6.5, heightIn: 3, depthIn: 1.5, shape: "wide" },
    },
  ],
  "desktop-photo-paw-easel": [
    {
      id: "7x5-birch",
      label: "7×5″ — Birch & Walnut Desk Easel",
      priceDelta: 0,
      size: { widthIn: 7, heightIn: 5, depthIn: 0.5, shape: "landscape" },
    },
    {
      id: "8x6-walnut",
      label: "8×6″ — Heirloom Walnut Easel",
      priceDelta: 12,
      size: { widthIn: 8, heightIn: 6, depthIn: 0.5, shape: "landscape" },
    },
  ],
  "slate-portrait-plaque": [
    {
      id: "7x9-slate",
      label: "7×9″ — Natural Cleft Slate",
      priceDelta: 0,
      note: "Portrait stone plaque with easel",
      size: { widthIn: 7, heightIn: 9, depthIn: 0.38, shape: "portrait" },
    },
    {
      id: "8x10-slate",
      label: "8×10″ — Large Natural Slate",
      priceDelta: 16,
      note: "Large portrait stone plaque",
      size: { widthIn: 8, heightIn: 10, depthIn: 0.38, shape: "portrait" },
    },
  ],
  "silhouette-wall-sign": [
    {
      id: "10x8-birch",
      label: "10×8″ — Birch & Walnut Frame",
      priceDelta: 0,
      size: { widthIn: 10, heightIn: 8, depthIn: 0.5, shape: "landscape" },
    },
    {
      id: "12x9-walnut",
      label: "12×9″ — Large Statement Sign",
      priceDelta: 16,
      size: { widthIn: 12, heightIn: 9, depthIn: 0.5, shape: "landscape" },
    },
  ],
  "portrait-magnet-tile": [
    {
      id: "2.5x2.5-tile",
      label: "2.5×2.5″ — Single Birch & Walnut Tile",
      priceDelta: 0,
      size: { widthIn: 2.5, heightIn: 2.5, depthIn: 0.25, shape: "square" },
    },
    {
      id: "3x3-tile",
      label: "3×3″ — Large Portrait Magnet Tile",
      priceDelta: 6,
      size: { widthIn: 3, heightIn: 3, depthIn: 0.25, shape: "square" },
    },
  ],
  "tea-light-holder": [
    {
      id: "3.5x3.5-birch",
      label: "3.5×3.5″ — Baltic Birch Cube",
      priceDelta: 0,
      size: { widthIn: 3.5, heightIn: 3.5, depthIn: 3.5, shape: "square" },
    },
    {
      id: "4x4-walnut",
      label: "4×4″ — Walnut Trim Cube",
      priceDelta: 10,
      size: { widthIn: 4, heightIn: 4, depthIn: 4, shape: "square" },
    },
  ],
  "bookmark-token-set": [
    {
      id: "2x6-walnut",
      label: "2×6″ — Walnut Bookmark + 1.5″ Token",
      priceDelta: 0,
      size: { widthIn: 2, heightIn: 6, depthIn: 0.1, shape: "portrait" },
    },
    {
      id: "2x6-duo",
      label: "2×6″ — Gift Set of 2 Bookmarks & Tokens",
      priceDelta: 18,
      size: { widthIn: 2, heightIn: 6, depthIn: 0.1, shape: "portrait" },
    },
  ],
  "wind-chime-sail": [
    {
      id: "2.5x4.5-walnut",
      label: "2.5×4.5″ Sail — Full 28″ Bronze Chime",
      priceDelta: 0,
      size: { widthIn: 2.5, heightIn: 4.5, depthIn: 0.2, shape: "portrait" },
    },
    {
      id: "3x5.5-large",
      label: "3×5.5″ Sail — Large 34″ Deep-Tone Chime",
      priceDelta: 16,
      size: { widthIn: 3, heightIn: 5.5, depthIn: 0.2, shape: "portrait" },
    },
  ],
  "slate-garden-stake": [
    {
      id: "6x4-slate",
      label: "6×4″ — Natural Slate + 14″ Steel Stake",
      priceDelta: 0,
      size: { widthIn: 6, heightIn: 4, depthIn: 0.38, shape: "landscape" },
    },
    {
      id: "8x5-slate",
      label: "8×5″ — Large Garden Slate + Stake",
      priceDelta: 14,
      size: { widthIn: 8, heightIn: 5, depthIn: 0.38, shape: "landscape" },
    },
  ],
  "hardwood-photo-album": [
    {
      id: "9x7-walnut",
      label: "9×7″ — Walnut Cover (Fits 4×6″ Photos)",
      priceDelta: 0,
      size: { widthIn: 9, heightIn: 7, depthIn: 1.25, shape: "landscape" },
    },
    {
      id: "11x8.5-walnut",
      label: "11×8.5″ — Large Album (Fits 5×7″ Photos)",
      priceDelta: 18,
      size: { widthIn: 11, heightIn: 8.5, depthIn: 1.25, shape: "landscape" },
    },
  ],
  "slate-coaster-set": [
    {
      id: "4x4-set4",
      label: "4×4″ — Set of 4 Natural Slate Coasters",
      priceDelta: 0,
      size: { widthIn: 4, heightIn: 4, depthIn: 0.25, shape: "square" },
    },
    {
      id: "4x4-set6",
      label: "4×4″ — Set of 6 Natural Slate Coasters",
      priceDelta: 14,
      size: { widthIn: 4, heightIn: 4, depthIn: 0.25, shape: "square" },
    },
  ],
  "photo-memory-cube": [
    {
      id: "4.5x4.5-birch",
      label: "4.5×4.5″ — Birch Cube + Walnut Lid",
      priceDelta: 0,
      size: { widthIn: 4.5, heightIn: 4.5, depthIn: 4.5, shape: "square" },
    },
    {
      id: "5.5x5.5-walnut",
      label: "5.5×5.5″ — Large Heirloom Cube",
      priceDelta: 16,
      size: { widthIn: 5.5, heightIn: 5.5, depthIn: 5.5, shape: "square" },
    },
  ],
  "window-suncatcher": [
    {
      id: "5-round",
      label: "5″ Ø — Walnut & Warm Amber Acrylic",
      priceDelta: 0,
      size: { widthIn: 5, heightIn: 5, depthIn: 0.25, shape: "round" },
    },
    {
      id: "6-round",
      label: "6″ Ø — Large Window Suncatcher",
      priceDelta: 10,
      size: { widthIn: 6, heightIn: 6, depthIn: 0.25, shape: "round" },
    },
  ],
  "leather-memorial-cuff": [
    {
      id: "7.5x1-med",
      label: "7.5×0.75″ — Medium Saddle-Tan Cuff",
      priceDelta: 0,
      size: { widthIn: 7.5, heightIn: 0.75, depthIn: 0.12, shape: "wide" },
    },
    {
      id: "8.5x1-lrg",
      label: "8.5×0.75″ — Large Saddle-Tan Cuff",
      priceDelta: 4,
      size: { widthIn: 8.5, heightIn: 0.75, depthIn: 0.12, shape: "wide" },
    },
  ],
  "large-memory-chest": [
    {
      id: "9x6-maple",
      label: "9×6″ (4″ deep) — Hard Maple Chest",
      priceDelta: 0,
      size: { widthIn: 9, heightIn: 6, depthIn: 4, shape: "landscape" },
    },
    {
      id: "11x8-walnut",
      label: "11×8″ (5″ deep) — Heirloom Walnut Chest",
      priceDelta: 28,
      size: { widthIn: 11, heightIn: 8, depthIn: 5, shape: "landscape" },
    },
  ],
  "plant-pot-marker": [
    {
      id: "2.5x6-birch",
      label: "2.5×6″ — Baltic Birch Stake",
      priceDelta: 0,
      size: { widthIn: 2.5, heightIn: 6, depthIn: 0.13, shape: "portrait" },
    },
    {
      id: "2.5x6-walnut",
      label: "2.5×6″ — American Black Walnut Stake",
      priceDelta: 5,
      size: { widthIn: 2.5, heightIn: 6, depthIn: 0.13, shape: "portrait" },
    },
  ],
  "actual-ink-paw-tag": [
    {
      id: "2.25x3.75-maple",
      label: "2.25×3.75″ — Hard Maple Wood Tag",
      priceDelta: 0,
      size: { widthIn: 2.25, heightIn: 3.75, depthIn: 0.19, shape: "portrait" },
    },
    {
      id: "2.5x4-walnut",
      label: "2.5×4″ — Solid Walnut Wood Tag",
      priceDelta: 6,
      size: { widthIn: 2.5, heightIn: 4, depthIn: 0.19, shape: "portrait" },
    },
  ],
  "collar-tag-valet-tray": [
    {
      id: "8x5.5-walnut",
      label: "8×5.5″ — Solid Walnut Valet Tray",
      priceDelta: 0,
      size: { widthIn: 8, heightIn: 5.5, depthIn: 0.75, shape: "landscape" },
    },
    {
      id: "9.5x6.5-walnut",
      label: "9.5×6.5″ — Large Entryway Valet",
      priceDelta: 14,
      size: { widthIn: 9.5, heightIn: 6.5, depthIn: 0.75, shape: "landscape" },
    },
  ],
  "clinic-remembrance-plaque": [
    {
      id: "12x14-birch",
      label: "12×14″ — Framed Clinic Wall Plaque",
      priceDelta: 0,
      note: "Portrait · Includes brass clinic nameplate",
      size: { widthIn: 12, heightIn: 14, depthIn: 0.75, shape: "portrait" },
    },
    {
      id: "14x18-walnut",
      label: "14×18″ — Large Lobby Edition",
      priceDelta: 35,
      note: "Large portrait clinic display",
      size: { widthIn: 14, heightIn: 18, depthIn: 0.75, shape: "portrait" },
    },
  ],
  "breed-silhouette-fur-window": [
    {
      id: "7x5.5-birch",
      label: "7×5.5″ — Birch & Walnut Silhouette",
      priceDelta: 0,
      size: { widthIn: 7, heightIn: 5.5, depthIn: 0.65, shape: "landscape" },
    },
    {
      id: "8.5x6.5-walnut",
      label: "8.5×6.5″ — Large Breed Silhouette",
      priceDelta: 12,
      size: { widthIn: 8.5, heightIn: 6.5, depthIn: 0.65, shape: "landscape" },
    },
  ],
  "hinged-glass-memorial-cabinet": [
    {
      id: "9x11-walnut",
      label: "9×11″ (2.5″ deep) — Walnut Cabinet",
      priceDelta: 0,
      note: "Portrait hinged glass-door display",
      size: { widthIn: 9, heightIn: 11, depthIn: 2.5, shape: "portrait", clayDiscIn: 3.75 },
    },
    {
      id: "11x14-walnut",
      label: "11×14″ (3″ deep) — Large Walnut Cabinet",
      priceDelta: 34,
      note: "Large portrait cabinet for big breeds",
      size: { widthIn: 11, heightIn: 14, depthIn: 3, shape: "portrait", clayDiscIn: 4.5 },
    },
  ],
  "two-tier-memory-shelf": [
    {
      id: "12x12-walnut",
      label: "12×12″ (4″ deep) — Solid Walnut Shelf",
      priceDelta: 0,
      note: "Square two-tier shadow shelf",
      size: { widthIn: 12, heightIn: 12, depthIn: 4, shape: "square", clayDiscIn: 3.75 },
    },
    {
      id: "14x14-walnut",
      label: "14×14″ (4.5″ deep) — Extra-Large Shelf",
      priceDelta: 36,
      note: "Extra room for larger toys & bandanas",
      size: { widthIn: 14, heightIn: 14, depthIn: 4.5, shape: "square", clayDiscIn: 4.5 },
    },
  ],
  "slotted-collar-vial-frame": [
    {
      id: "11x9-walnut",
      label: "11×9″ — Walnut & Birch Frame",
      priceDelta: 0,
      note: "Landscape · Photo + 3D name + vial + collar",
      size: { widthIn: 11, heightIn: 9, depthIn: 1.5, shape: "landscape" },
    },
    {
      id: "13x10-walnut",
      label: "13×10″ — Large Heirloom Walnut Frame",
      priceDelta: 22,
      note: "Landscape · Fits 5×7″ photo & large collars",
      size: { widthIn: 13, heightIn: 10, depthIn: 1.5, shape: "landscape" },
    },
  ],
  "twin-paw-dual-photo-frame": [
    {
      id: "11x9-maple",
      label: "11×9″ — Hard Maple Shadow Frame",
      priceDelta: 0,
      note: "Landscape · Two photos + twin paw prints",
      size: { widthIn: 11, heightIn: 9, depthIn: 1.5, shape: "landscape", clayDiscIn: 3.5 },
    },
    {
      id: "13x10-walnut",
      label: "13×10″ — Large Solid Walnut Frame",
      priceDelta: 20,
      note: "Landscape · Extra-wide dual display",
      size: { widthIn: 13, heightIn: 10, depthIn: 1.5, shape: "landscape", clayDiscIn: 4 },
    },
  ],
  "scrabble-tile-shadow-box": [
    {
      id: "9x9-walnut",
      label: "9×9″ — Walnut & Charcoal Shadow Box",
      priceDelta: 0,
      note: "Square 2″ deep shadow box",
      size: { widthIn: 9, heightIn: 9, depthIn: 2, shape: "square" },
    },
    {
      id: "11x11-walnut",
      label: "11×11″ — Large Square Shadow Box",
      priceDelta: 20,
      note: "Square 2.25″ deep for long names & wide collars",
      size: { widthIn: 11, heightIn: 11, depthIn: 2.25, shape: "square" },
    },
  ],
  "laser-cut-keepsake-shadow-box": [
    {
      id: "9x9-walnut",
      label: "9×9″ — Walnut & Charcoal Shadow Box",
      priceDelta: 0,
      note: "Square 2″ deep all-in-one tribute",
      size: { widthIn: 9, heightIn: 9, depthIn: 2, shape: "square" },
    },
    {
      id: "11x11-walnut",
      label: "11×11″ — Large Story Shadow Box",
      priceDelta: 22,
      note: "Square 2.25″ deep heirloom edition",
      size: { widthIn: 11, heightIn: 11, depthIn: 2.25, shape: "square" },
    },
  ],
  "scallop-photo-clay-collar-frame": [
    {
      id: "10x8-walnut-birch",
      label: "10×8″ — Walnut & Birch Frame",
      priceDelta: 0,
      note: "Landscape · Clay paw + framed photo + collar",
      size: { widthIn: 10, heightIn: 8, depthIn: 1.75, shape: "landscape", clayDiscIn: 3.75 },
    },
    {
      id: "12x9.5-walnut-birch",
      label: "12×9.5″ — Large Walnut & Birch Frame",
      priceDelta: 24,
      note: "Landscape · Best for large clay prints & collars",
      size: { widthIn: 12, heightIn: 9.5, depthIn: 1.75, shape: "landscape", clayDiscIn: 4.5 },
    },
  ],
};

function getDefaultSizeFor(slug: string): ProductSizeSpec {
  return (
    PRODUCT_VARIANTS_MAP[slug]?.[0]?.size ??
    PRODUCT_SIZE_DEFAULTS[slug] ?? { widthIn: 10, heightIn: 8, shape: "landscape" }
  );
}

function parseBasePrice(priceStr: string): number {
  const match = priceStr.match(/\$(\d+)/);
  return match ? Number(match[1]) : 45;
}

const FLAGSHIP_KEEPSAKE_CASE: CatalogProduct = {
  id: "the-keepsake-case",
  slug: "the-keepsake-case",
  name: "The Keepsake Case",
  tagline: "One handcrafted shadow-box frame that holds the clay paw print, a lock of fur, and their collar.",
  image: "/images/keepsake-case.webp",
  alt: "The Keepsake Case — handcrafted wooden memorial frame holding a clay paw print, glass fur recess, engraved name Biscuit 2011–2026, and brass collar hook",
  description:
    "Our signature piece. Built around the exact clay paw print your clinic sent home, paired with a glass-covered fur chamber and a solid aged-brass hook underneath for their collar. Engraved in any language or alphabet, with a free proof sent before we cut a single layer.",
  meta: "8×10″ or 10×12″ · Portrait · Sized to your print",
  materials:
    "Solid kiln-dried hard maple or American black walnut outer frame, layered 1/8″ Baltic birch interior stepped to your clay disc, 1/8″ clear picture glass over the fur well, solid aged-brass collar hook, hand-rubbed matte oil finish.",
  basePrice: 85,
  priceDisplay: "from $85",
  category: "fur",
  featured: true,
  badge: "Signature piece",
  defaultSize: getDefaultSizeFor("the-keepsake-case"),
  variants: PRODUCT_VARIANTS_MAP["the-keepsake-case"],
  addons: getAddonsForProduct("case-8x10"),
  whatsIncluded: [
    "Custom-measured stepped recess cut to fit your clinic's clay paw disc",
    "Glass-covered lock of fur chamber",
    "Solid aged-brass collar hook mounted cleanly underneath",
    "Laser engraving in any language, alphabet, or custom handwriting",
    "Free scaled digital proof before anything is cut",
  ],
  whatYouNeed: getWhatYouNeedForProduct("the-keepsake-case"),
  needTags: getNeedTagsForProduct("the-keepsake-case"),
};

const CORE_PRODUCTS: CatalogProduct[] = KEEPSAKES.map((k) => {
  const defaultSize = getDefaultSizeFor(k.id);
  return {
    id: k.id,
    slug: k.id,
    name: k.name,
    tagline: k.description,
    image: k.image,
    alt: k.alt,
    description: k.description,
    meta: k.meta,
    materials: k.materials,
    basePrice: Number(k.schemaPrice),
    priceDisplay: k.price,
    category: CORE_CAT_MAP[k.id] ?? "paw",
    defaultSize,
    variants: PRODUCT_VARIANTS_MAP[k.id] ?? [
      { id: "standard", label: "Standard Studio Edition", priceDelta: 0, size: defaultSize },
    ],
    addons: getAddonsForProduct(k.id),
    whatsIncluded: [
      "Hand-finished and laser-engraved in our Schaumburg, IL workshop",
      "Engraving included in any language, script, or accent at no extra charge",
      "Free scaled digital proof sent for your approval before we cut",
      "Careful protective packaging or free local Schaumburg pickup",
    ],
    whatYouNeed: getWhatYouNeedForProduct(k.id),
    needTags: getNeedTagsForProduct(k.id),
  };
});

/**
 * What the label on each card says to a customer. The labels in ideas.ts are
 * notes to ourselves about margins and competitors, and stay on /ideas.
 */
const SHOP_LABELS: Record<string, string> = {
  "fur-vial-stand": "For a lock of fur",
  "photo-collar-frame": "Photo and collar",
  "nose-print-disc": "From a nose photo",
  "paw-fur-window": "For a lock of fur",
  "leather-keychain": "To carry with you",
  "cat-whisker-box": "For cats",
  "desktop-photo-paw-easel": "Photo and clay print",
  "slate-portrait-plaque": "Natural slate",
  "silhouette-wall-sign": "3D silhouette",
  "portrait-magnet-tile": "Small gift",
  "tea-light-holder": "Sympathy gift",
  "bookmark-token-set": "Small gift",
  "wind-chime-sail": "For the garden",
  "slate-garden-stake": "Outdoor memorial",
  "hardwood-photo-album": "Holds your photos",
  "slate-coaster-set": "Natural slate",
  "photo-memory-cube": "Keepsake box",
  "window-suncatcher": "For a window",
  "leather-memorial-cuff": "To wear",
  "large-memory-chest": "Room for a collar and toy",
  "plant-pot-marker": "Small gift",
  "actual-ink-paw-tag": "From an ink print",
  "collar-tag-valet-tray": "For every day",
  "clinic-remembrance-plaque": "For clinics",
  "breed-silhouette-fur-window": "Their breed, cut out",
  "hinged-glass-memorial-cabinet": "Heirloom cabinet",
  "two-tier-memory-shelf": "Holds toys and collar",
  "slotted-collar-vial-frame": "3D raised lettering",
  "twin-paw-dual-photo-frame": "Two photos and prints",
  "scrabble-tile-shadow-box": "Letter tiles",
  "laser-cut-keepsake-shadow-box": "Everything in one frame",
  "scallop-photo-clay-collar-frame": "Clay, photo and collar",
};

const STUDIO_PRODUCTS: CatalogProduct[] = IDEAS.map((idea) => {
  const base = parseBasePrice(idea.price);
  const defaultSize = getDefaultSizeFor(idea.id);
  const sizeLabel =
    defaultSize.shape === "round"
      ? `${defaultSize.widthIn}″ Ø`
      : `${defaultSize.widthIn}×${defaultSize.heightIn}″`;
  return {
    id: idea.id,
    slug: idea.id,
    name: idea.title,
    tagline: idea.description,
    image: idea.image,
    alt: idea.alt,
    description: idea.description,
    meta: `${sizeLabel} · ${SHOP_LABELS[idea.id]}`,
    materials: idea.materials,
    basePrice: base,
    priceDisplay: idea.price,
    category: idea.cat,
    badge: SHOP_LABELS[idea.id],
    defaultSize,
    variants: PRODUCT_VARIANTS_MAP[idea.id] ?? [
      { id: "standard", label: `${sizeLabel} — Standard Studio Finish`, priceDelta: 0, size: defaultSize },
      { id: "heirloom-walnut", label: `${sizeLabel} — Heirloom Walnut`, priceDelta: 12, size: defaultSize },
    ],
    addons: getAddonsForProduct(idea.id),
    whatsIncluded: [
      "Made to order by hand in Schaumburg, Illinois",
      "Laser engraving in any language or alphabet included",
      "Free digital proof before anything is cut",
      "Remake guarantee if the finished piece ever differs from your proof",
    ],
    whatYouNeed: getWhatYouNeedForProduct(idea.id),
    needTags: getNeedTagsForProduct(idea.id),
  };
});

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  FLAGSHIP_KEEPSAKE_CASE,
  ...CORE_PRODUCTS,
  ...STUDIO_PRODUCTS,
];

export function getProductBySlug(slug: string): CatalogProduct | undefined {
  const clean = slug.replace(/^idea-/, "").toLowerCase();
  if (clean === "case-8x10" || clean === "case-10x12") {
    return FLAGSHIP_KEEPSAKE_CASE;
  }
  return CATALOG_PRODUCTS.find((p) => p.slug === clean || p.id === clean);
}

export function getRelatedProducts(slug: string, count = 4): CatalogProduct[] {
  const current = getProductBySlug(slug);
  const others = CATALOG_PRODUCTS.filter((p) => p.slug !== current?.slug);
  if (!current) return others.slice(0, count);
  const sameCat = others.filter((p) => p.category === current.category);
  const rest = others.filter((p) => p.category !== current.category);
  return [...sameCat, ...rest].slice(0, count);
}


/**
 * What each piece can't be made without, where that isn't simply everything it
 * can hold. Each inner list is a choice: any one of them will do.
 */
const REQUIRED_NEEDS: Record<string, NeedTag[][]> = {
  "fur-keepsake-box": [["fur"]],
  "slate-wall-plaque": [["photo", "ink"]],
  "nose-print-disc": [["photo", "ink"]],
  "slate-coaster-set": [["photo", "ink"]],
  "photo-memory-cube": [["collar", "fur"], ["photo"]],
  "large-memory-chest": [["collar", "clay", "fur"], ["photo"]],
  "breed-silhouette-fur-window": [["fur"]],
  "two-tier-memory-shelf": [["collar"], ["photo"]],
};

/** What is still needed for this piece, given what the family has. */
export function stillNeeded(product: CatalogProduct, have: NeedTag[]): NeedTag[][] {
  // A piece that can be made from a name alone needs nothing else.
  if (product.needTags.includes("nothing")) return [];
  const required = REQUIRED_NEEDS[product.slug] ?? product.needTags.map((t) => [t]);
  return required.filter((choice) => !choice.some((t) => have.includes(t)));
}

/**
 * The pieces that use something the family ticked, best match first: those
 * that can be made from it as it is, then those that need something more.
 */
export function getProductsForNeeds(
  selected: NeedTag[],
  products: CatalogProduct[] = CATALOG_PRODUCTS,
): { ready: CatalogProduct[]; almost: CatalogProduct[] } {
  if (selected.length === 0) return { ready: products, almost: [] };
  const uses = (p: CatalogProduct) => p.needTags.filter((t) => selected.includes(t)).length;
  const matches = products
    .filter((p) => uses(p) > 0)
    .sort((a, b) => uses(b) - uses(a) || a.needTags.length - b.needTags.length);
  return {
    ready: matches.filter((p) => stillNeeded(p, selected).length === 0),
    almost: matches
      .filter((p) => stillNeeded(p, selected).length > 0)
      .sort((a, b) => stillNeeded(a, selected).length - stillNeeded(b, selected).length),
  };
}

/** The materials a customer can pick between in the shop. */
export type ShopMaterial = "walnut" | "maple" | "birch" | "slate";

const SHOP_MATERIALS: ShopMaterial[] = ["walnut", "maple", "birch", "slate"];

/**
 * What a piece is made in. The choices on its page say so; where they only
 * give a size, the list of materials does. That list also names backing boards
 * and slate-grey metal, which nobody looking for walnut or slate means.
 */
export function shopMaterialsOf(product: CatalogProduct): ShopMaterial[] {
  const named = (text: string) =>
    SHOP_MATERIALS.filter((m) => text.toLowerCase().replace(/slate gr[ae]y/g, "").includes(m));
  const fromChoices = named(product.variants.map((v) => v.label).join(" "));
  if (fromChoices.length > 0) return fromChoices;
  return /aluminum|leather/i.test(product.materials) && !/walnut|maple|birch/i.test(product.materials)
    ? []
    : named(product.materials);
}
