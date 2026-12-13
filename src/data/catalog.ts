import { KEEPSAKES } from "./keepsakes";
import { IDEAS, type IdeaCategory } from "./ideas";
import { getAddonsForProduct, type ProductAddon } from "./addons";

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
  note?: string;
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
  variants: ProductVariant[];
  addons: ProductAddon[];
  turnaround: string;
  whatsIncluded: string[];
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
  "the-keepsake-case": [
    { id: "8x10-maple", label: "8×10″ — Hard Maple & Birch", priceDelta: 0, note: "Best for cats & small–medium dogs" },
    { id: "8x10-walnut", label: "8×10″ — Solid American Walnut", priceDelta: 18, note: "Rich dark heirloom grain" },
    { id: "10x12-maple", label: "10×12″ — Hard Maple & Birch", priceDelta: 25, note: "Best for large dog collars & prints" },
    { id: "10x12-walnut", label: "10×12″ — Solid American Walnut", priceDelta: 45, note: "Large heirloom display frame" },
  ],
  "fur-keepsake-box": [
    { id: "4x4-birch", label: "4×4″ — Baltic Birch", priceDelta: 0 },
    { id: "5x5-birch", label: "5×5″ — Baltic Birch", priceDelta: 10 },
    { id: "4x4-walnut", label: "4×4″ — Solid Walnut", priceDelta: 12 },
    { id: "5x5-walnut", label: "5×5″ — Solid Walnut", priceDelta: 22 },
  ],
  "collar-holder-board": [
    { id: "6x8-maple", label: "6×8″ — Hard Maple", priceDelta: 0 },
    { id: "6x8-walnut", label: "6×8″ — American Black Walnut", priceDelta: 8 },
  ],
  "paw-print-frame": [
    { id: "standard-walnut", label: "Standard (up to 4.5″ clay disc) — Walnut", priceDelta: 0 },
    { id: "large-walnut", label: "Large (up to 6″ clay disc) — Walnut", priceDelta: 10 },
  ],
  "live-edge-plaque": [
    { id: "6x8-basswood", label: "6×8″ Live-Edge Slab", priceDelta: 0 },
    { id: "8x10-basswood", label: "8×10″ Live-Edge Slab", priceDelta: 20 },
  ],
  "memorial-ornament": [
    { id: "single", label: "Single 3″ Birch Ornament", priceDelta: 0 },
    { id: "three-pack", label: "Family 3-Pack (3 Ornaments)", priceDelta: 27, note: "Save $9" },
  ],
  "collar-tag-keychain": [
    { id: "round-black", label: "1.25″ Round — Matte Black", priceDelta: 0 },
    { id: "round-slate", label: "1.25″ Round — Slate Gray", priceDelta: 0 },
    { id: "round-green", label: "1.25″ Round — Deep Forest Green", priceDelta: 0 },
    { id: "bone-black", label: "Bone Shape — Matte Black", priceDelta: 0 },
    { id: "heart-black", label: "Heart Shape — Matte Black", priceDelta: 0 },
  ],
  "slate-wall-plaque": [
    { id: "5x7-slate", label: "5×7″ Natural Cleft Slate", priceDelta: 0 },
    { id: "8x10-slate", label: "8×10″ Natural Cleft Slate", priceDelta: 18 },
  ],
  "urn-box-plate": [
    { id: "aluminum-black", label: "Matte Black Anodized Aluminum (Custom Size)", priceDelta: 0 },
    { id: "aluminum-bronze", label: "Brushed Bronze Aluminum (Custom Size)", priceDelta: 0 },
    { id: "natural-slate", label: "1/4″ Natural Cleft Slate Plate", priceDelta: 9 },
  ],
};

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
  meta: "8×10″ or 10×12″ · Sized to your print",
  materials:
    "Solid kiln-dried hard maple or American black walnut outer frame, layered 1/8″ Baltic birch interior stepped to your clay disc, 1/8″ clear picture glass over the fur well, solid aged-brass collar hook, hand-rubbed matte oil finish.",
  basePrice: 85,
  priceDisplay: "from $85",
  category: "fur",
  featured: true,
  badge: "Signature piece",
  variants: PRODUCT_VARIANTS_MAP["the-keepsake-case"],
  addons: getAddonsForProduct("case-8x10"),
  turnaround: "Free proof within 24 hours · Ships in 5–7 business days after approval",
  whatsIncluded: [
    "Custom-measured stepped recess cut to fit your clinic's clay paw disc",
    "Glass-covered lock of fur chamber",
    "Solid aged-brass collar hook mounted cleanly underneath",
    "Laser engraving in any language, alphabet, or custom handwriting",
    "Free scaled digital proof before anything is cut",
  ],
};

const CORE_PRODUCTS: CatalogProduct[] = KEEPSAKES.map((k) => ({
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
  variants: PRODUCT_VARIANTS_MAP[k.id] ?? [
    { id: "standard", label: "Standard Studio Edition", priceDelta: 0 },
  ],
  addons: getAddonsForProduct(k.id),
  turnaround: "Free proof within 24 hours · Ships in 5–7 business days after approval",
  whatsIncluded: [
    "Hand-finished and laser-engraved in our Schaumburg, IL workshop",
    "Engraving included in any language, script, or accent at no extra charge",
    "Free scaled digital proof sent for your approval before we cut",
    "Careful protective packaging or free local Schaumburg pickup",
  ],
}));

const STUDIO_PRODUCTS: CatalogProduct[] = IDEAS.map((idea) => {
  const base = parseBasePrice(idea.price);
  return {
    id: idea.id,
    slug: idea.id,
    name: idea.title,
    tagline: idea.description,
    image: idea.image,
    alt: idea.alt,
    description: idea.description,
    meta: idea.badge,
    materials: idea.materials,
    basePrice: base,
    priceDisplay: idea.price,
    category: idea.cat,
    badge: idea.badge,
    variants: [
      { id: "standard", label: "Standard Studio Finish", priceDelta: 0 },
      { id: "heirloom-walnut", label: "Heirloom Walnut / Upgraded Finish", priceDelta: 12 },
    ],
    addons: getAddonsForProduct(idea.id),
    turnaround: "Free proof within 24 hours · Ships in 5–7 business days after approval",
    whatsIncluded: [
      "Made to order by hand in Schaumburg, Illinois",
      "Laser engraving in any language or alphabet included",
      "Free digital proof before anything is cut",
      "Remake guarantee if the finished piece ever differs from your proof",
    ],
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

