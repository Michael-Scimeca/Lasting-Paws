import { type CutFileSpec } from "./cutfile";
import { ENGRAVING_FONTS, type EngravingFontId } from "@/data/engraving-fonts";
import type { EngravingSymbolId } from "@/components/EngravingSymbols";

const FONT_IDS: EngravingFontId[] = ENGRAVING_FONTS.map((f) => f.id);

/**
 * Turning a cut-file query string into a spec.
 *
 * Lifted out of the admin route because a second caller appeared: a shared
 * hand-off link serves the same geometry to somebody with no account. Parsed
 * twice it would be two parsers, and the first time they disagreed the file a
 * contractor cut would differ from the file that was proofed — while both
 * still looked right.
 *
 * Every value is clamped or dropped here rather than trusted. The query is
 * part of a URL people paste and edit.
 */
function num(v: string | null, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Pieces a customer is allowed to position. Anything else is ignored. */
const ARRANGEABLE = new Set(["clay", "vial", "photo", "symbol", "name", "sub"]);

/**
 * Parse a customer arrangement off the query string.
 *
 * Compact on purpose — `clay:54,197,75,75;vial:110,197,24,56` — because JSON in
 * a URL arrives percent-encoded and unreadable, and this value ends up in
 * workshop links that people read and paste by hand.
 *
 * Each entry is `id:xMm,yMm,wMm,hMm`, centre-origin, measured from the bottom
 * left. Anything malformed is dropped rather than guessed at: a wrong number
 * here cuts a hole in the wrong place.
 */
function parseLayout(raw: string | null, widthMm: number, heightMm: number) {
  if (!raw) return { layout: undefined, layoutSizes: undefined };
  const layout: Record<string, { xMm: number; yMm: number }> = {};
  const layoutSizes: Record<string, { wMm: number; hMm: number }> = {};

  for (const part of raw.split(";")) {
    const [id, csv] = part.split(":");
    if (!id || !csv || !ARRANGEABLE.has(id)) continue;
    const n = csv.split(",").map(Number);
    if (n.length !== 4 || n.some((v) => !Number.isFinite(v))) continue;
    const [x, y, w, h] = n;
    // Reject anything outside the blank outright. Clamping would quietly move
    // the piece somewhere the customer never chose and still cut it.
    if (w <= 0 || h <= 0) continue;
    if (x - w / 2 < 0 || x + w / 2 > widthMm) continue;
    if (y - h / 2 < 0 || y + h / 2 > heightMm) continue;
    layout[id] = { xMm: x, yMm: y };
    layoutSizes[id] = { wMm: w, hMm: h };
  }

  return Object.keys(layout).length > 0
    ? { layout, layoutSizes }
    : { layout: undefined, layoutSizes: undefined };
}

export function specFromQuery(q: URLSearchParams): CutFileSpec {
  const rawFont = q.get("font") as EngravingFontId | null;
  const fontId: EngravingFontId =
    rawFont && FONT_IDS.includes(rawFont) ? rawFont : "garamond";
  const fontMeta = ENGRAVING_FONTS.find((f) => f.id === fontId);

  // The preview letter-spaces some faces (Cinzel at 0.1em, Josefin at 0.16em).
  // Dropping it here would make the cut differ from the approved proof.
  const letterSpacingEm = Number.parseFloat(fontMeta?.letterSpacing ?? "0") || 0;

  const spec: CutFileSpec = {
    reference: (q.get("ref") || "LP-DRAFT").slice(0, 32),
    petName: (q.get("pet") || "").slice(0, 60),
    dates: (q.get("dates") || "").slice(0, 40),
    line: (q.get("line") || "").slice(0, 80),
    fontId,
    letterSpacingEm,
    symbolId: (q.get("symbol") as EngravingSymbolId) || undefined,
    symbolSizeMm: num(q.get("symbolMm"), 14),
    widthMm: num(q.get("w"), 203),
    heightMm: num(q.get("h"), 254),
    clayDiscMm: q.get("disc") ? num(q.get("disc"), 0) || undefined : undefined,
    uppercaseName: fontMeta?.uppercase ?? q.get("upper") === "1",
    nameSizeMm: num(q.get("nameMm"), 18),
    /* Clamped: a kerf wider than 1 mm is not a diode beam, it is a typo, and it
     * would silently shrink every recess past usefulness. */
    kerfMm: Math.min(1, Math.max(0, num(q.get("kerf"), 0))),
  };

  const { layout, layoutSizes } = parseLayout(q.get("layout"), spec.widthMm, spec.heightMm);
  spec.layout = layout;
  spec.layoutSizes = layoutSizes;

  // Raised letters are a different operation on different material, so the file
  // changes shape rather than just its colours. Anything but an explicit
  // "raised" stays engraved.
  // Vial pocket as "24x52" — millimetres, clearance already applied by the
  // product page. Anything malformed or outside a sane range is dropped
  // rather than guessed at, exactly as a bad layout is.
  const sizeParam = (raw: string | null) => {
    if (!raw) return undefined;
    const m = /^(\d{1,3})x(\d{1,3})$/.exec(raw.trim());
    if (!m) return undefined;
    const wMm = Number(m[1]);
    const hMm = Number(m[2]);
    if (wMm < 5 || hMm < 5 || wMm > spec.widthMm || hMm > spec.heightMm) return undefined;
    return { wMm, hMm };
  };
  spec.vialPocketMm = sizeParam(q.get("vial"));
  spec.photoApertureMm = sizeParam(q.get("photo"));
  /* collar=w,h,span — the pair of slots and the distance between their
   * centres. Sent only when the piece actually carries a collar. */
  const collar = q.get("collar");
  if (collar) {
    const [w, h, span] = collar.split(",").map(Number);
    if ([w, h, span].every((n) => Number.isFinite(n) && n > 0)) {
      spec.collarSlotMm = { wMm: w, hMm: h, spanMm: span };
    }
  }

  spec.letteringStyle = q.get("style") === "raised" ? "raised" : "engraved";
  spec.subLetteringStyle = q.get("subStyle") === "raised" ? "raised" : "engraved";
  spec.symbolStyle = q.get("symStyle") === "raised" ? "raised" : "engraved";
  return spec;
}
