import type { ModularFrameConfig } from "@/components/ModularFrameBuilder";
import type { AdminOrderItem } from "@/lib/admin/store";
import type { PhysicalDimensions } from "@/lib/dimensions";
import type { PlacedMm } from "@/lib/frameArrange";
import type { StudioConfig } from "@/lib/studioConfig";

/**
 * One order line, made safe to read.
 *
 * What arrives at the order endpoint is whatever the sender typed, and it is
 * written to disk and later drawn by the admin, the customer's order page and
 * the cut file. A null item or a numeric pet name was enough to make the whole
 * dashboard fail to load, which hides every other order with it. So a line is
 * rebuilt field by field on the way in and again on the way out: the second
 * pass is for orders already on disk, and for files edited by hand.
 */

const MAX_TEXT = 400;
const MAX_ITEMS = 60;
export const MAX_QUANTITY = 99;

export function cleanText(v: unknown, max = MAX_TEXT): string {
  if (typeof v !== "string" && typeof v !== "number") return "";
  return (
    String(v)
      // Control characters have no business in a name and break headers, CSV
      // rows and SVG alike. Tabs and newlines are kept as spaces.
      .replace(/[\t\n\r]+/g, " ")
      .replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")
      .trim()
      .slice(0, max)
  );
}

export function cleanNumber(v: unknown, min: number, max: number): number | undefined {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  if (!Number.isFinite(n)) return undefined;
  return Math.min(max, Math.max(min, n));
}

export function cleanDate(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  return Number.isNaN(Date.parse(v)) ? undefined : v;
}

function record(v: unknown): Record<string, unknown> | undefined {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : undefined;
}

const LAYOUT_KEYS = ["clay", "vial", "photo", "collar", "text", "symbol", "name", "sub"];

function cleanLayoutMm(v: unknown): ModularFrameConfig["layoutMm"] {
  const src = record(v);
  if (!src) return undefined;
  const out: NonNullable<ModularFrameConfig["layoutMm"]> = {};
  for (const key of LAYOUT_KEYS) {
    const pos = record(src[key]);
    const xMm = cleanNumber(pos?.xMm, -2000, 2000);
    const yMm = cleanNumber(pos?.yMm, -2000, 2000);
    if (!pos || xMm === undefined || yMm === undefined) continue;
    out[key] = { xMm, yMm };
    for (const extra of ["artWPct", "artHPct", "wMm", "hMm"] as const) {
      const n = cleanNumber(pos[extra], 0, 5000);
      if (n !== undefined) out[key][extra] = n;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/** Where the preview had each piece and line of lettering, for the cut file. */
function cleanPlacedMm(v: unknown): PlacedMm | undefined {
  const src = record(v);
  if (!src) return undefined;
  const at = (raw: unknown) => {
    const r = record(raw);
    const xMm = cleanNumber(r?.xMm, -2000, 2000);
    const yMm = cleanNumber(r?.yMm, -2000, 2000);
    return xMm === undefined || yMm === undefined ? undefined : { xMm, yMm };
  };
  const out: PlacedMm = {};
  for (const id of ["clay", "vial", "photo", "symbol", "collar"] as const) {
    const pos = at(src[id]);
    if (pos) out[id] = pos;
  }
  const spanMm = cleanNumber(record(src.collar)?.spanMm, 20, 1000);
  if (out.collar && spanMm !== undefined) out.collar.spanMm = spanMm;
  for (const id of ["name", "sub"] as const) {
    const pos = at(src[id]);
    const raw = record(src[id])?.lines;
    if (!pos || !Array.isArray(raw)) continue;
    const lines = raw.slice(0, 12).map((l) => cleanText(l, 200)).filter(Boolean);
    if (lines.length > 0) out[id] = { ...pos, lines };
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

const BOOL_KEYS = [
  "showClay", "showPhoto", "showCollar", "showVial", "showText", "showName", "showSub",
  "swapSides", "layoutTouched",
];
const TEXT_KEYS = [
  "outerFinish", "frameWood", "backerWood", "pawMode", "photoFrameStyle", "photoFrameFinish",
  "photoFinish", "collarStyle", "furStyle", "fontId", "symbolId", "letteringStyle",
  "subLetteringStyle", "raisedFinish", "textCase", "customPhotoName", "symbolStyle", "vialSizeId",
];
const NUMBER_KEYS = [
  "nameScale", "subScale", "symbolScale", "letterSpacingOffset", "subLetterSpacingOffset",
  "lineGapScale", "symbolGap", "subGap", "strokeThickness", "verticalNudge", "burnDarkness",
];
/** Without these the preview and the cut file have nothing to draw from. */
const REQUIRED_TEXT: Record<string, string> = {
  outerFinish: "walnut-birch",
  frameWood: "walnut",
  backerWood: "birch",
  pawMode: "clay",
  photoFrameStyle: "scalloped",
  photoFrameFinish: "walnut",
  collarStyle: "woven",
  fontId: "garamond",
  symbolId: "none",
  letteringStyle: "engraved",
  raisedFinish: "walnut",
};

function cleanShadow(v: unknown) {
  const src = record(v);
  if (!src) return undefined;
  const out: Record<string, number> = {};
  for (const k of ["extrusionDepth", "angleDeg", "shadowDistance", "shadowBlur", "shadowOpacity"]) {
    const n = cleanNumber(src[k], 0, 360);
    if (n === undefined) return undefined;
    out[k] = n;
  }
  return out;
}

export function cleanFrameConfig(v: unknown): ModularFrameConfig | undefined {
  const src = record(v);
  if (!src) return undefined;
  const out: Record<string, unknown> = {
    showClay: false,
    showPhoto: false,
    showCollar: false,
    showVial: false,
    showText: true,
    swapSides: false,
    nameScale: 100,
    subScale: 100,
    symbolScale: 100,
    ...REQUIRED_TEXT,
  };
  for (const k of BOOL_KEYS) if (typeof src[k] === "boolean") out[k] = src[k];
  for (const k of TEXT_KEYS) {
    const s = cleanText(src[k], 160);
    if (s) out[k] = s;
  }
  for (const k of NUMBER_KEYS) {
    const n = cleanNumber(src[k], -500, 500);
    if (n !== undefined) out[k] = n;
  }
  const shadow = cleanShadow(src.raisedShadow);
  if (shadow) out.raisedShadow = shadow;
  const layoutMm = cleanLayoutMm(src.layoutMm);
  if (layoutMm) out.layoutMm = layoutMm;
  const placedMm = cleanPlacedMm(src.placedMm);
  if (placedMm) out.placedMm = placedMm;
  return out as unknown as ModularFrameConfig;
}

export function cleanStudioConfig(v: unknown): StudioConfig | undefined {
  const src = record(v);
  if (!src) return undefined;
  const out: Record<string, unknown> = {};
  for (const k of [
    "fontId", "symbolId", "material", "materialLabel", "frameWood", "backerWood",
    "letteringStyle", "raisedFinish", "textCase",
  ]) {
    const s = cleanText(src[k], 80);
    if (s) out[k] = s;
  }
  for (const k of NUMBER_KEYS) {
    const n = cleanNumber(src[k], -500, 500);
    if (n !== undefined) out[k] = n;
  }
  return out.fontId ? (out as unknown as StudioConfig) : undefined;
}

function cleanDimensions(v: unknown): PhysicalDimensions | undefined {
  const src = record(v);
  if (!src) return undefined;
  const widthMm = cleanNumber(src.widthMm, 5, 3000);
  const heightMm = cleanNumber(src.heightMm, 5, 3000);
  if (widthMm === undefined || heightMm === undefined) return undefined;
  const out: Record<string, unknown> = {
    widthMm,
    heightMm,
    widthIn: cleanNumber(src.widthIn, 0.1, 120) ?? widthMm / 25.4,
    heightIn: cleanNumber(src.heightIn, 0.1, 120) ?? heightMm / 25.4,
    maxWidthMm: cleanNumber(src.maxWidthMm, 5, 3000) ?? widthMm,
    maxHeightMm: cleanNumber(src.maxHeightMm, 5, 3000) ?? heightMm,
    variantScale: cleanNumber(src.variantScale, 0.1, 1) ?? 1,
    isRound: src.isRound === true,
    shape: cleanText(src.shape, 20) || "portrait",
    imperialLabel: cleanText(src.imperialLabel, 60),
    metricLabel: cleanText(src.metricLabel, 60),
    shapeLabel: cleanText(src.shapeLabel, 40),
  };
  for (const k of ["depthIn", "diameterIn", "diameterMm", "clayDiscIn", "clayDiscMm"]) {
    const n = cleanNumber(src[k], 0, 3000);
    if (n !== undefined) out[k] = n;
  }
  const variantLabel = cleanText(src.variantLabel, 160);
  if (variantLabel) out.variantLabel = variantLabel;
  return out as unknown as PhysicalDimensions;
}

export function cleanOrderItem(v: unknown): AdminOrderItem | null {
  const src = record(v);
  if (!src) return null;
  const p = record(src.personalization) ?? {};
  const productSlug = cleanText(src.productSlug, 120);
  const productName = cleanText(src.productName, 200) || productSlug;
  if (!productName) return null;

  const pers: NonNullable<AdminOrderItem["personalization"]> = {
    petName: cleanText(p.petName, 120),
    dates: cleanText(p.dates, 120),
    engravingNote: cleanText(p.engravingNote, 400),
  };
  for (const k of [
    "pawMeasurement", "layout", "letteringStyle", "subLetteringStyle", "buildSummary",
    "symbolStyle", "vialPocket", "photoAperture", "wrapPaper", "photoFileName",
  ] as const) {
    const s = cleanText(p[k], 600);
    if (s) pers[k] = s;
  }
  const symbolMm = cleanNumber(p.symbolMm, 1, 600);
  if (symbolMm !== undefined) pers.symbolMm = symbolMm;

  const item: AdminOrderItem = {
    productName,
    unitPrice: cleanNumber(src.unitPrice, 0, 100_000) ?? 0,
    quantity: Math.round(cleanNumber(src.quantity, 1, MAX_QUANTITY) ?? 1),
    personalization: pers,
    addons: Array.isArray(src.addons)
      ? src.addons.slice(0, 20).flatMap((a) => {
          const r = record(a);
          const id = cleanText(r?.id, 80);
          if (!r || !id) return [];
          return [{ id, label: cleanText(r.label, 160) || id, price: cleanNumber(r.price, 0, 10_000) ?? 0 }];
        })
      : [],
  };
  if (productSlug) item.productSlug = productSlug;
  for (const k of ["lineId", "variantId", "variantLabel"] as const) {
    const s = cleanText(src[k], 600);
    if (s) item[k] = s;
  }
  // Only this site's own pictures. An order is drawn inside the admin, and an
  // address of the sender's choosing would tell them when it was opened.
  const image = cleanText(src.image, 300);
  if (/^\/(?!\/)[\w\-./%]+$/.test(image)) item.image = image;

  const frameConfig = cleanFrameConfig(src.frameConfig);
  if (frameConfig) item.frameConfig = frameConfig;
  const original = cleanFrameConfig(src.frameConfigOriginal);
  if (original) item.frameConfigOriginal = original;
  const studioConfig = cleanStudioConfig(src.studioConfig);
  if (studioConfig) item.studioConfig = studioConfig;
  const dims = cleanDimensions(src.frameDimensions);
  if (dims) item.frameDimensions = dims;
  const adjusted = cleanDate(src.buildAdjustedAt);
  if (adjusted) item.buildAdjustedAt = adjusted;
  return item;
}

export function cleanOrderItems(v: unknown): AdminOrderItem[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, MAX_ITEMS).flatMap((it) => {
    const clean = cleanOrderItem(it);
    return clean ? [clean] : [];
  });
}
