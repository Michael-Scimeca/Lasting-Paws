import type { CutFileSpec, HandArt } from "./cutfile";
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

/** Longest dates and quote the shop takes. The file wraps them, never cuts them. */
const MAX_TEXT = 400;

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
  const layout: Record<string, { xMm: number; yMm: number }> = {};
  for (const part of (raw ?? "").split(";")) {
    const [id, csv] = part.split(":");
    if (!id || !csv || !ARRANGEABLE.has(id)) continue;
    const n = csv.split(",").map(Number);
    if (n.length !== 4 || n.some((v) => !Number.isFinite(v))) continue;
    const [x, y, w, h] = n;
    // A position off the blank is ignored, and the file finds the piece a spot
    // of its own. Clamping would quietly move it somewhere nobody chose.
    if (w <= 0 || h <= 0) continue;
    if (x - w / 2 < 0 || x + w / 2 > widthMm) continue;
    if (y - h / 2 < 0 || y + h / 2 > heightMm) continue;
    layout[id] = { xMm: x, yMm: y };
  }
  return Object.keys(layout).length > 0 ? layout : undefined;
}

/** `photo:66x66@100,140` — a picture burned by hand, and where its middle goes. */
function parseHandArt(raw: string | null, widthMm: number, heightMm: number): HandArt[] {
  const out: HandArt[] = [];
  for (const part of (raw ?? "").split(";")) {
    const m = /^(photo|paw):([\d.]+)x([\d.]+)(?:@([\d.]+),([\d.]+))?$/.exec(part.trim());
    if (!m) continue;
    const [wMm, hMm] = [Number(m[2]), Number(m[3])];
    if (!(wMm > 0) || !(hMm > 0) || wMm > widthMm || hMm > heightMm) continue;
    out.push({
      kind: m[1] as HandArt["kind"],
      wMm,
      hMm,
      ...(m[4] ? { at: { xMm: Number(m[4]), yMm: Number(m[5]) } } : {}),
    });
  }
  return out.slice(0, 2);
}

/** Lines of lettering, one per row, each short enough to be a line. */
function parseLines(raw: string | null): string[] | undefined {
  const lines = (raw ?? "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 12);
  return lines.length > 0 ? lines.map((l) => l.slice(0, 200)) : undefined;
}

export function specFromQuery(q: URLSearchParams): CutFileSpec {
  const font = (key: string): EngravingFontId | undefined => {
    const raw = q.get(key) as EngravingFontId | null;
    return raw && FONT_IDS.includes(raw) ? raw : undefined;
  };
  const fontId = font("font") ?? "garamond";
  const fontMeta = ENGRAVING_FONTS.find((f) => f.id === fontId);
  /** A number inside sane limits, or nothing. Tracking may be negative. */
  const within = (key: string, min: number, max: number) => {
    const raw = q.get(key);
    const n = Number(raw);
    return raw !== null && raw !== "" && Number.isFinite(n) && n >= min && n <= max ? n : undefined;
  };

  // The preview letter-spaces some faces (Cinzel at 0.1em, Josefin at 0.16em).
  // Dropping it here would make the cut differ from the approved proof.
  const letterSpacingEm =
    within("track", -0.2, 1) ?? (Number.parseFloat(fontMeta?.letterSpacing ?? "0") || 0);

  const spec: CutFileSpec = {
    reference: (q.get("ref") || "LP-DRAFT").slice(0, 32),
    petName: (q.get("pet") || "").slice(0, 120),
    hideName: q.get("noname") === "1",
    dates: (q.get("dates") || "").slice(0, MAX_TEXT),
    line: (q.get("line") || "").slice(0, MAX_TEXT),
    fontId,
    subFontId: font("subFont"),
    letterSpacingEm,
    subLetterSpacingEm: within("subTrack", -0.2, 1),
    nameLineHeightEm: within("lead", 0.5, 3),
    joinSub: q.get("sub") === "joined",
    nameLines: parseLines(q.get("nameLines")),
    subLines: parseLines(q.get("subLines")),
    symbolId: (q.get("symbol") as EngravingSymbolId) || undefined,
    symbolSizeMm: num(q.get("symbolMm"), 20),
    widthMm: num(q.get("w"), 203),
    heightMm: num(q.get("h"), 254),
    clayDiscMm: q.get("disc") ? num(q.get("disc"), 0) || undefined : undefined,
    uppercaseName: fontMeta?.uppercase ?? q.get("upper") === "1",
    round: q.get("round") === "1",
    nameSizeMm: Math.min(200, num(q.get("nameMm"), 18)),
    subSizeMm: Math.min(100, num(q.get("subMm"), 8)),
    /* Clamped: a kerf wider than 1 mm is not a diode beam, it is a typo, and it
     * would silently shrink every recess past usefulness. */
    kerfMm: Math.min(1, Math.max(0, num(q.get("kerf"), 0))),
  };

  spec.layout = parseLayout(q.get("layout"), spec.widthMm, spec.heightMm);
  spec.handArt = parseHandArt(q.get("art"), spec.widthMm, spec.heightMm);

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
  /* photo=40x58,arch — the hole behind the photo frame, and its shape. */
  const [photoSize, photoShape] = (q.get("photo") ?? "").split(",");
  const aperture = sizeParam(photoSize);
  if (aperture) {
    spec.photoApertureMm = {
      ...aperture,
      ...(photoShape === "ellipse" || photoShape === "arch" ? { shape: photoShape } : {}),
    };
  }
  /* collar=w,h,span[,y] — the pair of slots, the distance between their
   * centres, and how far up the board they sit when the preview placed them. */
  const collar = q.get("collar");
  if (collar) {
    const [w, h, span, y] = collar.split(",").map(Number);
    if ([w, h, span].every((n) => Number.isFinite(n) && n > 0)) {
      spec.collarSlotMm = {
        wMm: w,
        hMm: h,
        spanMm: span,
        ...(y > 0 && y < spec.heightMm ? { yMm: y } : {}),
      };
    }
  }

  spec.letteringStyle = q.get("style") === "raised" ? "raised" : "engraved";
  spec.subLetteringStyle = q.get("subStyle") === "raised" ? "raised" : "engraved";
  spec.symbolStyle = q.get("symStyle") === "raised" ? "raised" : "engraved";
  return spec;
}
