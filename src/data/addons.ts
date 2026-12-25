export interface ProductAddon {
  id: string;
  label: string;
  price: number;
  image?: string;
  /**
   * Set when a size or wood on the product page is this same upgrade, as
   * "variant they have" -> "variant it means". The product page leaves the
   * add-on out, because offering both let a customer pay for one slab twice.
   */
  sameAsVariant?: Record<string, string>;
}

export const ADDON_IMAGES: Record<string, string> = {
  "walnut-upgrade": "/images/addons/walnut-upgrade.jpg",
  "actual-print-engrave": "/images/addons/actual-print-engrave.jpg",
  "actual-print-back": "/images/addons/actual-print-engrave.jpg",
  "matching-keychain": "/images/addons/matching-keychain.jpg",
  "second-keychain": "/images/addons/matching-keychain.jpg",
  "glass-fur-vial": "/images/addons/glass-fur-vial.jpg",
  "second-brass-hook": "/images/addons/brass-hook.jpg",
  "brass-collar-hook": "/images/addons/brass-hook.jpg",
  "brass-pins": "/images/addons/brass-hook.jpg",
  "walnut-stand": "/images/addons/walnut-stand.jpg",
  "walnut-easel": "/images/addons/walnut-stand.jpg",
  "inside-lid-note": "/images/addons/inside-lid-note.jpg",
  "back-engraving": "/images/addons/inside-lid-note.jpg",
  "back-tribute": "/images/addons/inside-lid-note.jpg",
  "back-dedication": "/images/addons/inside-lid-note.jpg",
  "gift-box": "/images/addons/gift-box.jpg",
  "portrait-beside": "/images/hero-plaque.webp",
  "photo-portrait": "/images/hero-plaque.webp",
  "lid-portrait": "/images/hero-plaque.webp",
  "size-8x10": "/images/live-edge-plaque.webp",
  "size-8x10-slate": "/images/slate-wall-plaque.webp",
  "family-3-pack": "/images/memorial-ornament.webp",
  "extra-pages": "/images/fur-keepsake-box.webp",
  "cedar-tray": "/images/fur-keepsake-box.webp",
};

export function getAddonImage(addonId: string): string {
  return ADDON_IMAGES[addonId] ?? "/images/addons/walnut-upgrade.jpg";
}

export const PRODUCT_ADDONS: Record<string, ProductAddon[]> = {
  "case-8x10": [
    {
      id: "walnut-upgrade",
      label: "Solid walnut frame upgrade",
      price: 18,
      sameAsVariant: { "8x10-maple": "8x10-walnut", "10x12-maple": "10x12-walnut" },
    },
    { id: "actual-print-engrave", label: "Actual paw or nose print engraving", price: 12 },
    { id: "matching-keychain", label: "Matching collar tag keychain", price: 16 },
  ],
  "case-10x12": [
    // $20, the difference between the two 10×12 frames on the product page.
    { id: "walnut-upgrade", label: "Solid walnut frame upgrade", price: 20 },
    { id: "actual-print-engrave", label: "Actual paw or nose print engraving", price: 12 },
    { id: "matching-keychain", label: "Matching collar tag keychain", price: 16 },
  ],
  "fur-keepsake-box": [
    {
      id: "walnut-upgrade",
      label: "Solid walnut upgrade",
      price: 12,
      sameAsVariant: { "4x4-birch": "4x4-walnut", "5x5-birch": "5x5-walnut" },
    },
    { id: "inside-lid-note", label: "Engraved inside-lid note", price: 10 },
    { id: "matching-keychain", label: "Matching collar tag keychain", price: 16 },
  ],
  "collar-holder-board": [
    { id: "actual-print-engrave", label: "Actual paw or nose print", price: 12 },
    { id: "glass-fur-vial", label: "Glass fur vial recess", price: 14 },
    { id: "second-brass-hook", label: "Second brass collar hook", price: 10 },
  ],
  "paw-print-frame": [
    { id: "portrait-beside", label: "Engraved portrait beside print", price: 15 },
    { id: "brass-collar-hook", label: "Solid brass collar hook underneath", price: 14 },
  ],
  "live-edge-plaque": [
    {
      id: "size-8x10",
      label: "Upgrade to 8×10″ slab",
      price: 20,
      sameAsVariant: { "6x8-basswood": "8x10-basswood" },
    },
    { id: "actual-print-engrave", label: "Actual paw or nose print", price: 12 },
    { id: "walnut-stand", label: "Walnut desktop display stand", price: 10 },
  ],
  "memorial-ornament": [
    { id: "back-engraving", label: "Back-side quote engraving", price: 8 },
    {
      id: "family-3-pack",
      label: "Upgrade to family 3-pack",
      price: 27,
      sameAsVariant: { single: "three-pack" },
    },
    { id: "gift-box", label: "Keepsake gift box", price: 6 },
  ],
  "collar-tag-keychain": [
    { id: "actual-print-back", label: "Actual paw or nose print on back", price: 10 },
    { id: "second-keychain", label: "Add a second matching keychain", price: 16 },
  ],
  "slate-wall-plaque": [
    {
      id: "size-8x10-slate",
      label: "Upgrade to 8×10″ slate",
      price: 18,
      sameAsVariant: { "5x7-slate": "8x10-slate" },
    },
    { id: "walnut-easel", label: "Handcrafted walnut easel stand", price: 12 },
    { id: "photo-portrait", label: "Laser-engraved photo portrait", price: 15 },
  ],
  "urn-box-plate": [
    { id: "actual-print-engrave", label: "Actual paw or nose print", price: 12 },
    { id: "brass-pins", label: "Brass corner mounting pins", price: 8 },
  ],
  "photo-collar-frame": [
    { id: "glass-fur-vial", label: "Recessed glass fur vial", price: 14 },
    { id: "walnut-upgrade", label: "Solid walnut upgrade", price: 12 },
  ],
  "slate-portrait-plaque": [
    { id: "walnut-easel", label: "Solid walnut display stand", price: 12 },
    { id: "back-tribute", label: "Back-side tribute note", price: 10 },
  ],
  "hardwood-photo-album": [
    { id: "back-dedication", label: "Engraved back cover dedication", price: 14 },
    { id: "extra-pages", label: "Extra 20 archival photo pages", price: 12 },
  ],
  "large-memory-chest": [
    { id: "lid-portrait", label: "Engraved full photo on lid", price: 22 },
    { id: "cedar-tray", label: "Removable fur & tag divider tray", price: 15 },
  ],
};

export const UNIVERSAL_ADDONS: ProductAddon[] = [
  { id: "actual-print-engrave", label: "Actual paw or nose print engraving", price: 12 },
  { id: "back-tribute", label: "Engraved back tribute note", price: 10 },
  { id: "matching-keychain", label: "Matching collar tag keychain", price: 16 },
  { id: "walnut-stand", label: "Walnut display stand", price: 12 },
];

export function getAddonsForProduct(productId: string): ProductAddon[] {
  const cleanId = productId.replace(/^idea-/, "");
  return PRODUCT_ADDONS[cleanId] ?? [];
}

/** Shifts numeric dollar values inside price strings like "$48", "from $55", "$48–$65" by extraDollars. */
export function addToPriceString(basePrice: string, extraDollars: number): string {
  if (!extraDollars) return basePrice;
  return basePrice.replace(/\$(\d+)/g, (_, num) => `$${Number(num) + extraDollars}`);
}
