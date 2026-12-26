import fs from "node:fs";
import path from "node:path";
import * as opentype from "opentype.js";
import type { EngravingFontId } from "@/data/engraving-fonts";

/**
 * Turns lettering into outlines, for the cut file and for the check that runs
 * before an order is accepted. Server only: it reads the font files from disk.
 *
 * Both callers share it on purpose. The check has to answer "can the workshop
 * burn this exact text in this exact face", and it can only do that by asking
 * the code that will do the burning.
 */

/**
 * The file behind each typeface, already at the weight the preview draws.
 *
 * opentype.js reads the outlines a font file stores and ignores its weight
 * axis, so a variable font comes out at its default instance: Montserrat and
 * Josefin default to 100, which burned hairlines under a bold preview. Every
 * file here is therefore a static one, pinned to the `weight` in
 * data/engraving-fonts.ts.
 */
const FONT_FILES: Record<EngravingFontId, string> = {
  garamond: "EBGaramond-SemiBold.ttf",
  playfair: "PlayfairDisplay-SemiBold.ttf",
  baskerville: "LibreBaskerville-Bold.ttf",
  cinzel: "Cinzel-SemiBold.ttf",
  cormorant: "CormorantGaramond-SemiBold.ttf",
  lora: "Lora-SemiBold.ttf",
  merriweather: "Merriweather-Bold.ttf",
  bodoni: "BodoniModa-SemiBold.ttf",
  raylin: "raylin-regular.otf",
  raylinbold: "raylin-bold.otf",
  barlow: "BarlowCondensed-ExtraBold.ttf",
  montserrat: "Montserrat-SemiBold.ttf",
  josefin: "JosefinSans-SemiBold.ttf",
  opensans: "OpenSans-SemiBold.ttf",
  raleway: "Raleway-SemiBold.ttf",
  poppins: "Poppins-SemiBold.ttf",
  oswald: "Oswald-SemiBold.ttf",
  quicksand: "Quicksand-Bold.ttf",
  doublecaramelsans: "double-caramel-sans.otf",
  thickcondensed: "thick-condensed.otf",
  greatvibes: "GreatVibes-Regular.ttf",
  dancing: "DancingScript-Bold.ttf",
  alexbrush: "AlexBrush-Regular.ttf",
  allura: "Allura-Regular.ttf",
  pacifico: "Pacifico-Regular.ttf",
  sacramento: "Sacramento-Regular.ttf",
  parisienne: "Parisienne-Regular.ttf",
  caveat: "Caveat-Bold.ttf",
  buttercreamy: "butter-creamy.ttf",
  littlemoments: "ci-little-moments.ttf",
  doublecaramelscript: "double-caramel-script.ttf",
  stylishbeautiful: "stylish-beautiful.otf",
  summerdance: "summer-dance.otf",
  summerdancealt: "summer-dance-alt.otf",
  sweetdaisyslant: "sweet-daisy-slant.otf",
  barnhorse: "bfc-barn-horse.otf",
  summerbreak: "bfc-summer-break.otf",
  blacksticky: "black-sticky.otf",
  sugarbakery: "sugar-bakery-alt.ttf",
  sweetcupcake: "sweet-cupcake-bold.ttf",
  sweetdaisy: "sweet-daisy.otf",
  sweetdaisysmooth: "sweet-daisy-smooth.otf",
  thick: "thick.otf",
  craftblock: "craftblock.ttf",
};

/**
 * Where a character goes when the chosen face does not have it. The browser
 * does the same thing in the preview (every family ends in a serif), so a dash
 * the display faces lack is cut as the dash the customer was shown. Open Sans
 * follows for the alphabets Garamond does not cover.
 */
const FALLBACKS: EngravingFontId[] = ["garamond", "opensans"];

const cache = new Map<string, opentype.Font>();

function loadFont(id: EngravingFontId): opentype.Font {
  const file = FONT_FILES[id] ?? FONT_FILES.garamond;
  const cached = cache.get(file);
  if (cached) return cached;
  const buf = fs.readFileSync(path.join(process.cwd(), "fonts", file));
  const font = opentype.parse(
    buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
  );
  cache.set(file, font);
  return font;
}

/** Joiners and variation marks draw nothing and must not count as missing. */
const INVISIBLE = /[\u200B-\u200F\u2060\uFE00-\uFE0F\uFEFF\u00AD]/u;

/**
 * Whether this font can really draw this character. A few of the display
 * faces list a character and then store an empty shape for it, which burns as
 * a gap in the middle of a name.
 */
function canDraw(font: opentype.Font, ch: string): boolean {
  if (!font.hasChar(ch)) return false;
  if (/\s/u.test(ch)) return true;
  return font.charToGlyph(ch).getPath(0, 0, 100).commands.length > 0;
}

function fontFor(ch: string, chosen: EngravingFontId): opentype.Font | null {
  for (const id of [chosen, ...FALLBACKS]) {
    const font = loadFont(id);
    if (canDraw(font, ch)) return font;
  }
  return null;
}

/** NFC so "e" plus a separate accent becomes the one letter fonts carry. */
function charactersOf(text: string): string[] {
  return Array.from(text.normalize("NFC").replace(/\s/gu, " ")).filter(
    (ch) => !INVISIBLE.test(ch)
  );
}

/** Characters no font in the workshop can draw, each listed once. */
export function unsupportedCharacters(text: string, fontId: EngravingFontId): string[] {
  const missing = new Set<string>();
  for (const ch of charactersOf(text)) {
    if (!fontFor(ch, fontId)) missing.add(ch);
  }
  return [...missing];
}

export interface OutlinedLine {
  /** Path data in millimetres. Every contour is closed. */
  d: string;
  /** Advance width: what the line takes up, including its side bearings. */
  widthMm: number;
  /** The ink itself, for keeping lettering on the board. */
  box: { x1: number; y1: number; x2: number; y2: number } | null;
}

const EMPTY: OutlinedLine = { d: "", widthMm: 0, box: null };

interface Placed {
  glyph: opentype.Glyph;
  xMm: number;
}

function layOut(
  text: string,
  fontId: EngravingFontId,
  sizeMm: number,
  letterSpacingEm: number
): { glyphs: Placed[]; widthMm: number } {
  const glyphs: Placed[] = [];
  let x = 0;
  let previous: { font: opentype.Font; glyph: opentype.Glyph } | null = null;

  for (const ch of charactersOf(text)) {
    const font = fontFor(ch, fontId);
    if (!font) continue;
    const glyph = font.charToGlyph(ch);
    const scale = sizeMm / font.unitsPerEm;
    if (previous) {
      if (previous.font === font) {
        x += font.getKerningValue(previous.glyph, glyph) * scale;
      }
      x += letterSpacingEm * sizeMm;
    }
    glyphs.push({ glyph, xMm: x });
    x += (glyph.advanceWidth ?? 0) * scale;
    previous = { font, glyph };
  }
  return { glyphs, widthMm: x };
}

/**
 * How far below the middle of a line its baseline sits, in em.
 *
 * A browser centres a font's own ascent and descent in the line, so this is
 * what puts a burned line at the height the preview showed it.
 */
export function baselineDropEm(fontId: EngravingFontId): number {
  const font = loadFont(fontId);
  return (font.ascender + font.descender) / 2 / font.unitsPerEm;
}

/** How wide a line sets, without building its outlines. */
export function lineWidthMm(
  text: string,
  fontId: EngravingFontId,
  sizeMm: number,
  letterSpacingEm = 0
): number {
  return layOut(text, fontId, sizeMm, letterSpacingEm).widthMm;
}

/** Outlines one line of lettering, centred on `centreXMm`. */
export function outlineLine(
  text: string,
  fontId: EngravingFontId,
  sizeMm: number,
  centreXMm: number,
  baselineYMm: number,
  letterSpacingEm = 0
): OutlinedLine {
  if (!text.trim() || !(sizeMm > 0)) return EMPTY;
  const { glyphs, widthMm } = layOut(text, fontId, sizeMm, letterSpacingEm);
  const startX = centreXMm - widthMm / 2;

  const parts: string[] = [];
  let x1 = Infinity;
  let y1 = Infinity;
  let x2 = -Infinity;
  let y2 = -Infinity;

  for (const { glyph, xMm } of glyphs) {
    const outline = glyph.getPath(startX + xMm, baselineYMm, sizeMm);
    if (outline.commands.length === 0) continue;
    parts.push(closedPathData(outline.commands));
    const box = outline.getBoundingBox();
    x1 = Math.min(x1, box.x1);
    y1 = Math.min(y1, box.y1);
    x2 = Math.max(x2, box.x2);
    y2 = Math.max(y2, box.y2);
  }

  return {
    d: parts.join(" "),
    widthMm,
    box: parts.length > 0 ? { x1, y1, x2, y2 } : null,
  };
}

/**
 * Path data with every contour explicitly closed.
 *
 * Fonts leave the last side of a contour implied. A filled shape on screen
 * closes it anyway, but a laser following the line stops short, and LightBurn
 * will not fill a shape it reads as open.
 */
function closedPathData(commands: opentype.PathCommand[]): string {
  const n = (v: number) => String(Math.round(v * 1000) / 1000);
  const out: string[] = [];
  let open = false;
  for (const c of commands) {
    switch (c.type) {
      case "M":
        if (open) out.push("Z");
        out.push(`M${n(c.x)} ${n(c.y)}`);
        open = true;
        break;
      case "L":
        out.push(`L${n(c.x)} ${n(c.y)}`);
        break;
      case "Q":
        out.push(`Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`);
        break;
      case "C":
        out.push(`C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`);
        break;
      case "Z":
        if (open) out.push("Z");
        open = false;
        break;
    }
  }
  if (open) out.push("Z");
  return out.join("");
}
