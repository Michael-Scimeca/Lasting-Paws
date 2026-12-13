// Materials, suppliers and the bill of materials behind each product.
//
// Prices are the December 2026 supplier figures from the sourcing research.
// Re-check them before a real purchase order — they move.
//
// The inventory maths follows standard practice:
//   reorder point = (average daily usage x lead time days) + safety stock
// When on-hand falls to or below the reorder point, order enough to get back
// to parLevel. Buildable quantity for a product is the smallest number of
// units its scarcest material allows.

export interface Material {
  id: string;
  name: string;
  /** What one unit is, for counting: "sheet", "board foot", "blank". */
  unit: string;
  supplier: string;
  supplierUrl?: string;
  /** What you actually buy: 50 blanks, one 4x8 sheet, etc. */
  packSize: number;
  packPrice: number;
  /** Working days from order to arrival. */
  leadTimeDays: number;
  /** Units to keep as a buffer against a late delivery or a busy week. */
  safetyStock: number;
  /** Top back up to this when reordering. */
  parLevel: number;
  notes?: string;
}

export interface BomLine {
  materialId: string;
  /** Units of the material consumed per finished piece. */
  qtyPerUnit: number;
}

export interface ProductBom {
  /** Matches a slug in catalog.ts. */
  productSlug: string;
  productName: string;
  /** What you sell it for, for the margin column. */
  price: number;
  /** Hands-on minutes, for the capacity column. */
  buildMinutes: number;
  lines: BomLine[];
}

export const MATERIALS: Material[] = [
  {
    id: "slate-5x7",
    name: "Slate plaque, 5x7, cleft edge",
    unit: "blank",
    supplier: "Slateworx",
    supplierUrl: "https://www.slateworx.com/all-blank-slate-products",
    packSize: 1,
    packPrice: 4.86,
    leadTimeDays: 7,
    safetyStock: 6,
    parLevel: 30,
    notes: "No published bulk tiers. No returns accepted.",
  },
  {
    id: "slate-8x10",
    name: "Slate plaque, 8x10, cleft edge",
    unit: "blank",
    supplier: "Slateworx",
    supplierUrl: "https://www.slateworx.com/all-blank-slate-products",
    packSize: 1,
    packPrice: 11.11,
    leadTimeDays: 7,
    safetyStock: 4,
    parLevel: 20,
  },
  {
    id: "anodized-tag",
    name: "Anodized aluminium tag, 1.25in",
    unit: "blank",
    supplier: "dogtagblanks.com",
    supplierUrl: "https://dogtagblanks.com/dog-tags/color-blank-aluminum-dog-tags/",
    packSize: 100,
    packPrice: 86,
    leadTimeDays: 7,
    safetyStock: 25,
    parLevel: 200,
    notes: "MOQ 50. $1.06 at 50-99, $0.86 at 100-249, $0.69 at 250+.",
  },
  {
    id: "split-ring",
    name: "Split ring, 1in nickel",
    unit: "ring",
    supplier: "Perry Blackburne",
    supplierUrl: "http://perryblackburne.com/Split-Rings--1--100Box_p_257.html",
    packSize: 100,
    packPrice: 9.5,
    leadTimeDays: 7,
    safetyStock: 25,
    parLevel: 200,
  },
  {
    id: "birch-round-3",
    name: "Birch ornament round, 3in",
    unit: "blank",
    supplier: "Etsy bulk / Bulk Tumblers",
    supplierUrl: "https://bulktumblers.com/products/100-pieces-round-circle-wood-blank-shape-1-to-5-size",
    packSize: 100,
    packPrice: 82,
    leadTimeDays: 10,
    safetyStock: 30,
    parLevel: 200,
  },
  {
    id: "jute-twine",
    name: "Jute twine",
    unit: "foot",
    supplier: "Uline",
    supplierUrl: "https://www.uline.com/Product/Detail/S-15340/Twine-Rope/Jute-Twine-4-ply",
    packSize: 3700,
    packPrice: 30,
    leadTimeDays: 3,
    safetyStock: 200,
    parLevel: 3700,
  },
  {
    id: "live-edge-basswood",
    name: "Live-edge basswood plank, 9-11in",
    unit: "blank",
    supplier: "Walnut Hollow",
    supplierUrl: "https://www.walnuthollow.com/collections/live-edge-surfaces",
    packSize: 1,
    packPrice: 7.99,
    leadTimeDays: 10,
    safetyStock: 5,
    parLevel: 25,
  },
  {
    id: "walnut-bf",
    name: "Walnut, 4/4 select",
    unit: "board foot",
    supplier: "Wood Vendors / Ocooch",
    supplierUrl: "https://woodvendors.com/walnut-lumber/",
    packSize: 1,
    packPrice: 9.55,
    leadTimeDays: 10,
    safetyStock: 8,
    parLevel: 40,
    notes: "Owl Hardwood in Des Plaines for picking boards in person; pricier.",
  },
  {
    id: "maple-ply-sqin",
    name: "Maple plywood, 1/4in",
    unit: "sq in",
    supplier: "Owl Hardwood",
    packSize: 4608,
    packPrice: 84,
    leadTimeDays: 7,
    safetyStock: 500,
    parLevel: 4608,
    notes: "One 4x8 sheet = 4,608 sq in.",
  },
  {
    id: "acrylic-window",
    name: "Acrylic sheet, 8x10 non-glare",
    unit: "sheet",
    supplier: "Home Depot (Optix)",
    supplierUrl: "https://www.homedepot.com/p/OPTIX-8-in-x-10-in-x-0-050-1-20-in-Clear-Non-Glare-Acrylic-Sheet-1X09241A/300085223",
    packSize: 1,
    packPrice: 4.98,
    leadTimeDays: 1,
    safetyStock: 3,
    parLevel: 12,
    notes: "Cuts into four 4x5 panes. Score and snap - the diode can't cut clear acrylic.",
  },
  {
    id: "brass-hook",
    name: "Solid brass hook",
    unit: "hook",
    supplier: "Surry General Store",
    supplierUrl: "https://surrygeneralstore.com/products/robe-hook-brass-single-prong.html",
    packSize: 1,
    packPrice: 6.95,
    leadTimeDays: 7,
    safetyStock: 5,
    parLevel: 30,
    notes: "Over half the material cost of the collar board. Worth sourcing cheaper.",
  },
  {
    id: "keyhole-hanger",
    name: "Keyhole hanger",
    unit: "hanger",
    supplier: "Picture Hardware",
    supplierUrl: "https://picturehardware.com/collections/sawtooths-and-light-duty-hangers-16",
    packSize: 100,
    packPrice: 22.95,
    leadTimeDays: 7,
    safetyStock: 20,
    parLevel: 100,
  },
  {
    id: "box-14x12x4",
    name: "Shipping box, 14x12x4",
    unit: "box",
    supplier: "Uline",
    supplierUrl: "https://www.uline.com/Product/Detail/S-4695/Corrugated-Boxes-200-Test/14-x-12-x-4-Corrugated-Boxes",
    packSize: 25,
    packPrice: 36.75,
    leadTimeDays: 3,
    safetyStock: 10,
    parLevel: 50,
  },
  {
    id: "box-12x10x4",
    name: "Shipping box, 12x10x4",
    unit: "box",
    supplier: "Uline",
    supplierUrl: "https://www.uline.com/Product/Detail/S-4119/Corrugated-Boxes-200-Test/12-x-10-x-4-Corrugated-Boxes",
    packSize: 25,
    packPrice: 24.5,
    leadTimeDays: 3,
    safetyStock: 10,
    parLevel: 50,
  },
  {
    id: "finish-oz",
    name: "Finishing oil / wax",
    unit: "oz",
    supplier: "Woodcraft (Howard Feed-N-Wax)",
    supplierUrl: "https://www.woodcraft.com/products/howard-feed-n-wax-wood-polish-and-conditioner-16-oz",
    packSize: 16,
    packPrice: 9.99,
    leadTimeDays: 5,
    safetyStock: 4,
    parLevel: 32,
  },
  {
    id: "masking-tape-ft",
    name: "Transfer / masking tape, 12in",
    unit: "foot",
    supplier: "TapeManBlue",
    packSize: 100,
    packPrice: 23.99,
    leadTimeDays: 5,
    safetyStock: 20,
    parLevel: 100,
  },
];

export const PRODUCT_BOMS: ProductBom[] = [
  {
    productSlug: "the-keepsake-case",
    productName: "The Keepsake Case 8x10",
    price: 85,
    buildMinutes: 120,
    lines: [
      { materialId: "walnut-bf", qtyPerUnit: 1.25 },
      { materialId: "maple-ply-sqin", qtyPerUnit: 80 },
      { materialId: "acrylic-window", qtyPerUnit: 0.25 },
      { materialId: "brass-hook", qtyPerUnit: 1 },
      { materialId: "keyhole-hanger", qtyPerUnit: 1 },
      { materialId: "finish-oz", qtyPerUnit: 0.5 },
      { materialId: "masking-tape-ft", qtyPerUnit: 1 },
      { materialId: "box-14x12x4", qtyPerUnit: 1 },
    ],
  },
  {
    productSlug: "collar-holder-board",
    productName: "Collar holder board",
    price: 40,
    buildMinutes: 43,
    lines: [
      { materialId: "walnut-bf", qtyPerUnit: 0.33 },
      { materialId: "brass-hook", qtyPerUnit: 1 },
      { materialId: "keyhole-hanger", qtyPerUnit: 1 },
      { materialId: "finish-oz", qtyPerUnit: 0.3 },
      { materialId: "masking-tape-ft", qtyPerUnit: 0.5 },
      { materialId: "box-12x10x4", qtyPerUnit: 1 },
    ],
  },
  {
    productSlug: "paw-print-frame",
    productName: "Paw print frame",
    price: 48,
    buildMinutes: 66,
    lines: [
      { materialId: "walnut-bf", qtyPerUnit: 0.43 },
      { materialId: "maple-ply-sqin", qtyPerUnit: 64 },
      { materialId: "keyhole-hanger", qtyPerUnit: 1 },
      { materialId: "finish-oz", qtyPerUnit: 0.3 },
      { materialId: "box-12x10x4", qtyPerUnit: 1 },
    ],
  },
  {
    productSlug: "live-edge-plaque",
    productName: "Live-edge photo plaque",
    price: 55,
    buildMinutes: 68,
    lines: [
      { materialId: "live-edge-basswood", qtyPerUnit: 1 },
      { materialId: "keyhole-hanger", qtyPerUnit: 1 },
      { materialId: "finish-oz", qtyPerUnit: 0.4 },
      { materialId: "box-14x12x4", qtyPerUnit: 1 },
    ],
  },
  {
    productSlug: "memorial-ornament",
    productName: "Memorial ornament",
    price: 18,
    buildMinutes: 18,
    lines: [
      { materialId: "birch-round-3", qtyPerUnit: 1 },
      { materialId: "jute-twine", qtyPerUnit: 1 },
      { materialId: "finish-oz", qtyPerUnit: 0.1 },
    ],
  },
  {
    productSlug: "collar-tag-keychain",
    productName: "Collar tag keychain",
    price: 22,
    buildMinutes: 18,
    lines: [
      { materialId: "anodized-tag", qtyPerUnit: 1 },
      { materialId: "split-ring", qtyPerUnit: 1 },
    ],
  },
  {
    productSlug: "slate-wall-plaque",
    productName: "Slate wall plaque 5x7",
    price: 45,
    buildMinutes: 38,
    lines: [
      { materialId: "slate-5x7", qtyPerUnit: 1 },
      { materialId: "keyhole-hanger", qtyPerUnit: 1 },
      { materialId: "finish-oz", qtyPerUnit: 0.2 },
      { materialId: "box-14x12x4", qtyPerUnit: 1 },
    ],
  },
  {
    productSlug: "fur-keepsake-box",
    productName: "Fur keepsake box",
    price: 48,
    buildMinutes: 68,
    lines: [
      { materialId: "maple-ply-sqin", qtyPerUnit: 140 },
      { materialId: "acrylic-window", qtyPerUnit: 0.11 },
      { materialId: "finish-oz", qtyPerUnit: 0.3 },
      { materialId: "box-12x10x4", qtyPerUnit: 1 },
    ],
  },
];

/** Cost of one unit of a material. */
export function unitCost(m: Material) {
  return m.packPrice / m.packSize;
}

/** Material cost of one finished piece. */
export function bomCost(bom: ProductBom) {
  return bom.lines.reduce((sum, line) => {
    const m = MATERIALS.find((x) => x.id === line.materialId);
    return m ? sum + unitCost(m) * line.qtyPerUnit : sum;
  }, 0);
}

/**
 * Reorder point: cover the lead time at the current burn rate, plus a buffer.
 * usagePerDay comes from what you've actually been building.
 */
export function reorderPoint(m: Material, usagePerDay: number) {
  return Math.ceil(usagePerDay * m.leadTimeDays + m.safetyStock);
}
