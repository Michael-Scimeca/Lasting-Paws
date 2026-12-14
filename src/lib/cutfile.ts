import fs from "node:fs";
import path from "node:path";
import * as opentype from "opentype.js";
import { SYMBOL_GEOMETRY, SYMBOL_VIEWBOX } from "@/data/engraving-symbol-paths";
import type { EngravingSymbolId } from "@/components/EngravingSymbols";
import type { EngravingFontId } from "@/data/engraving-fonts";
import { CUT_LAYERS } from "./cutLayers";

/**
 * Builds a production SVG for the LONGER Ray5 (or any LightBurn-driven laser).
 *
 * Three things make this a cut file rather than a picture:
 *  1. the document is sized in real millimetres, so it imports at true size;
 *  2. every glyph is converted to outlines, so the engraved name can never
 *     change because a font was missing on the workshop machine;
 *  3. operations are separated by stroke colour, which LightBurn maps to
 *     layers — black engrave, red cut, blue score.
 */

export { CUT_LAYERS } from "./cutLayers";

const FONT_FILES: Partial<Record<EngravingFontId, string>> = {
  garamond: "EBGaramond.ttf",
  playfair: "PlayfairDisplay.ttf",
  baskerville: "LibreBaskerville.ttf",
  cinzel: "Cinzel.ttf",
  barlow: "BarlowCondensed-Bold.ttf",
  montserrat: "Montserrat.ttf",
  josefin: "JosefinSans.ttf",
  opensans: "OpenSans.ttf",
};

const cache = new Map<string, opentype.Font>();

function loadFont(id: EngravingFontId): opentype.Font {
  const file = FONT_FILES[id] ?? "EBGaramond.ttf";
  const cached = cache.get(file);
  if (cached) return cached;

  const full = path.join(process.cwd(), "fonts", file);
  const resolved = fs.existsSync(full)
    ? full
    : path.join(process.cwd(), "fonts", "EBGaramond.ttf");
  const buf = fs.readFileSync(resolved);
  const font = opentype.parse(
    buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
  );
  cache.set(file, font);
  return font;
}

/** Outlines one centred line of text and returns its path data in mm. */
function centredTextPath(
  text: string,
  fontId: EngravingFontId,
  sizeMm: number,
  centreXMm: number,
  baselineYMm: number,
  letterSpacingEm = 0
): { d: string; widthMm: number } {
  const font = loadFont(fontId);
  const spacing = letterSpacingEm * sizeMm;

  // Measure first so the line can be centred on the piece.
  let width = font.getAdvanceWidth(text, sizeMm);
  if (spacing) width += spacing * Math.max(0, text.length - 1);

  let x = centreXMm - width / 2;
  const parts: string[] = [];

  if (spacing) {
    // Per-character so letter-spacing survives into the outlines.
    for (const ch of text) {
      const p = font.getPath(ch, x, baselineYMm, sizeMm);
      parts.push(p.toPathData(3));
      x += font.getAdvanceWidth(ch, sizeMm) + spacing;
    }
  } else {
    parts.push(font.getPath(text, x, baselineYMm, sizeMm).toPathData(3));
  }

  return { d: parts.filter(Boolean).join(" "), widthMm: width };
}


/**
 * The symbol as a positioned <g>, or null if we have no geometry for it.
 *
 * Solid symbols go on the engrave (black) layer as filled shapes. Single-line
 * art goes on the score (blue) layer as vector strokes, because LightBurn
 * groups operations by colour: a line drawing sharing the black fill layer
 * would be filled around its outline and come out as a doubled line.
 * stroke-width is left in grid units so the group transform scales it with
 * the symbol.
 */
function symbolGroup(
  id: EngravingSymbolId,
  xMm: number,
  yMm: number,
  scale: number
): string | null {
  const geo = SYMBOL_GEOMETRY[id];
  if (!geo) return null;

  const colour = geo.mode === "stroke" ? CUT_LAYERS.score : CUT_LAYERS.engrave;
  const inner = geo.markup.replace(/currentColor/g, colour);

  let attrs: string;
  if (geo.mode === "stroke") {
    attrs =
      `fill="none" stroke="${colour}" stroke-width="${geo.strokeWidth ?? 3}"` +
      (geo.linecap ? ` stroke-linecap="${geo.linecap}"` : "") +
      (geo.linejoin ? ` stroke-linejoin="${geo.linejoin}"` : "");
  } else {
    attrs = `fill="${colour}" stroke="none"`;
  }

  return (
    `  <g ${attrs} ` +
    `transform="translate(${xMm.toFixed(2)} ${yMm.toFixed(2)}) scale(${scale.toFixed(4)})">\n` +
    `    ${inner}\n  </g>`
  );
}

export interface CutFileSpec {
  reference: string;
  petName: string;
  dates?: string;
  line?: string;
  fontId: EngravingFontId;
  /** Finished piece size in millimetres. */
  widthMm: number;
  heightMm: number;
  /** Diameter of the clay disc recess, if this piece has one. */
  clayDiscMm?: number;
  /** Outline of the blank, cut rather than engraved. */
  includeOutline?: boolean;
  /** The symbol the customer picked, rendered from the same source as the preview. */
  symbolId?: EngravingSymbolId;
  symbolSizeMm?: number;
  nameSizeMm?: number;
  datesSizeMm?: number;
  lineSizeMm?: number;
  uppercaseName?: boolean;
  letterSpacingEm?: number;
}

export function buildCutFileSvg(spec: CutFileSpec): string {
  const {
    reference,
    petName,
    dates,
    line,
    fontId,
    widthMm,
    heightMm,
    clayDiscMm,
    includeOutline = true,
    symbolId,
    symbolSizeMm = 14,
    nameSizeMm = 18,
    datesSizeMm = 7,
    lineSizeMm = 5.5,
    uppercaseName = false,
    letterSpacingEm = 0,
  } = spec;

  const cx = widthMm / 2;
  const body: string[] = [];

  // Everything stacks from the vertical centre of the plate.
  let y = heightMm * 0.5;

  if (clayDiscMm) {
    // The recess is cut, not engraved, and sits above the lettering. The disc
    // is centred in the upper area, then the text block is centred in whatever
    // space is left below it — otherwise the lettering rides high and the
    // bottom third of the piece reads as empty.
    const discTop = Math.max(12, heightMm * 0.10);
    const discY = discTop + clayDiscMm / 2;
    body.push(
      `  <circle cx="${cx.toFixed(2)}" cy="${discY.toFixed(2)}" r="${(clayDiscMm / 2).toFixed(2)}" ` +
        `fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
    );

    const belowDisc = discY + clayDiscMm / 2;
    const available = heightMm - belowDisc;
    const blockHeight = nameSizeMm * 2.4;
    y = belowDisc + Math.max(10, (available - blockHeight) / 2) + nameSizeMm * 0.75;
  }

  if (symbolId && symbolId !== "none") {
    const scale = symbolSizeMm / SYMBOL_VIEWBOX;
    const sx = cx - symbolSizeMm / 2;
    const sy = y - nameSizeMm - symbolSizeMm - 4;
    const group = symbolGroup(symbolId, sx, sy, scale);
    if (group) body.push(group);
  }

  const name = uppercaseName ? petName.toUpperCase() : petName;
  if (name.trim()) {
    const { d } = centredTextPath(name, fontId, nameSizeMm, cx, y, letterSpacingEm);
    body.push(`  <path d="${d}" fill="${CUT_LAYERS.engrave}"/>`);
  }

  if (dates?.trim()) {
    const { d } = centredTextPath(dates, fontId, datesSizeMm, cx, y + nameSizeMm * 0.85, 0.18);
    body.push(`  <path d="${d}" fill="${CUT_LAYERS.engrave}"/>`);
  }

  if (line?.trim()) {
    const { d } = centredTextPath(line, fontId, lineSizeMm, cx, y + nameSizeMm * 1.75, 0.02);
    body.push(`  <path d="${d}" fill="${CUT_LAYERS.engrave}"/>`);
  }

  if (includeOutline) {
    body.push(
      `  <rect x="0" y="0" width="${widthMm}" height="${heightMm}" rx="2" ` +
        `fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
    );
  }

  const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Lasting Paws cut file — ${reference} — ${petName} — generated ${stamp} UTC
     Real size: ${widthMm} x ${heightMm} mm. Import into LightBurn at 1:1.
     Layers by colour: black = engrave (fill), red = cut, blue = score.
     All text is already outlined — no fonts required on the workshop machine. -->
<svg xmlns="http://www.w3.org/2000/svg"
     width="${widthMm}mm" height="${heightMm}mm"
     viewBox="0 0 ${widthMm} ${heightMm}">
${body.join("\n")}
</svg>
`;
}

/** Safe, descriptive filename: LP-1234-Biscuit-254x203mm.svg */
export function cutFileName(spec: CutFileSpec): string {
  const safe = spec.petName.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "-") || "piece";
  return `${spec.reference}-${safe}-${spec.widthMm}x${spec.heightMm}mm.svg`;
}
