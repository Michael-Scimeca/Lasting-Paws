import fs from "node:fs";
import path from "node:path";
import { SYMBOL_GEOMETRY, SYMBOL_VIEWBOX } from "@/data/engraving-symbol-paths";
import {
  getExternalSymbolAsset,
  type BuiltinEngravingSymbolId,
  type EngravingSymbolId,
} from "@/components/EngravingSymbols";
import type { EngravingFontId } from "@/data/engraving-fonts";
import { CUT_LAYERS } from "./cutLayers";
import { boardFromMm } from "./frameArrange";
import type { PhotoWindowShape } from "./handArt";
import { baselineDropEm, lineWidthMm, outlineLine, unsupportedCharacters } from "./letterOutlines";
import { subParagraph } from "./letteringSize";
import { lettersToCut } from "./lettersToCut";
import { isStrap, strapRow } from "./strapRow";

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
  cxMm: number,
  syMm: number,
  symbolSizeMm: number,
  raised = false
): string | null {
  const geo = SYMBOL_GEOMETRY[id as BuiltinEngravingSymbolId];
  if (geo) {
    const scale = symbolSizeMm / SYMBOL_VIEWBOX;
    const xMm = cxMm - symbolSizeMm / 2;
    // Appliqué is cut, not burned, so it leaves the engrave layer entirely.
    const colour = raised
      ? CUT_LAYERS.applique
      : geo.mode === "stroke"
        ? CUT_LAYERS.score
        : CUT_LAYERS.engrave;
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
      `  <g ${attrs} data-op="symbol" ` +
      `transform="translate(${xMm.toFixed(2)} ${syMm.toFixed(2)}) scale(${scale.toFixed(4)})">\n` +
      `    ${inner}\n  </g>`
    );
  }

  // External SVG library (Peeking Dog Breeds + Bonus Clipart)
  const ext = getExternalSymbolAsset(id);
  if (!ext) return null;
  const svgPath = path.join(process.cwd(), "public", ext.src.replace(/^\/+/, ""));
  if (!fs.existsSync(svgPath)) return null;
  const raw = fs.readFileSync(svgPath, "utf8");
  const vbMatch = raw.match(/viewBox="([^"]+)"/i);
  const bodyMatch = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  if (!vbMatch || !bodyMatch) return null;
  const [vx, vy, vw, vh] = vbMatch[1].trim().split(/[\s,]+/).map(Number);
  if (!vw || !vh) return null;
  const maxDim = Math.max(vw, vh);
  const scale = symbolSizeMm / maxDim;
  const drawW = vw * scale;
  const drawH = vh * scale;
  const tx = cxMm - drawW / 2 - vx * scale;
  const ty = syMm + (symbolSizeMm - drawH) / 2 - vy * scale;
  const cleanedInner = bodyMatch[1]
    .replace(
      /fill="#000(?:000)?"/gi,
      `fill="${raised ? CUT_LAYERS.applique : CUT_LAYERS.engrave}"`
    )
    .trim();

  return (
    `  <g fill="${raised ? CUT_LAYERS.applique : CUT_LAYERS.engrave}" stroke="none" data-op="symbol" ` +
    `transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(5)})">\n` +
    `    ${cleanedInner}\n  </g>`
  );
}

export type LetteringPart = "engraved" | "raised";

/** A picture the workshop burns by hand; the file only says where it goes. */
export interface HandArt {
  kind: "photo" | "paw";
  wMm: number;
  hMm: number;
  /** Centre, mm from the bottom-left, when the customer's preview placed it. */
  at?: { xMm: number; yMm: number };
}

export interface CutFileSpec {
  reference: string;
  /** Names the file. The name on the board is this too, unless `hideName`. */
  petName: string;
  hideName?: boolean;
  dates?: string;
  line?: string;
  fontId: EngravingFontId;
  /** The face for the dates and quote, when it differs from the name's. */
  subFontId?: EngravingFontId;
  /** Finished piece size in millimetres. */
  widthMm: number;
  heightMm: number;
  /** A round blank: cut as a circle, with the lettering kept inside it. */
  round?: boolean;
  /** Diameter of the clay disc recess, if this piece has one. */
  clayDiscMm?: number;
  /** Pocket for the fur vial, in millimetres, clearance already included. */
  vialPocketMm?: { wMm: number; hMm: number };
  /** Photo window, cut right through. An engraved photo has none. */
  photoApertureMm?: { wMm: number; hMm: number; shape?: PhotoWindowShape };
  /**
   * The pair of slots a collar strap threads through, their centre-to-centre
   * span, and how far up the board they sit when the preview has placed them.
   */
  collarSlotMm?: { wMm: number; hMm: number; spanMm: number; yMm?: number };
  /** Pictures burned by hand, which the lettering has to stay clear of. */
  handArt?: HandArt[];
  /** Outline of the blank, cut rather than engraved. */
  includeOutline?: boolean;
  /**
   * Measured kerf of the beam on this material, mm. Default 0 = geometry at its
   * true size.
   *
   * The beam is not a pencil line: it removes a channel about its own width, so a
   * recess cut along its own outline comes out a full kerf wider than drawn, and
   * the clay disc that should press in sits loose. Recesses are therefore cut
   * half a kerf INSIDE their line, which is exact here because the file knows
   * what each shape is for - every recess is a hole, so the direction is never
   * guessed at the way a generic path offset would have to.
   *
   * The blank's own outline is deliberately left on its true line. It is the
   * reference edge the moulding is built to, and growing it by half a kerf would
   * put the file at negative coordinates, where the gantry cannot follow it.
   *
   * Appliqué is not compensated either: those pieces are glued proud of the
   * backer rather than pressed into anything, so a kerf of slack has nowhere to
   * show.
   */
  kerfMm?: number;
  /** The symbol the customer picked, rendered from the same source as the preview. */
  symbolId?: EngravingSymbolId;
  symbolSizeMm?: number;
  /** Type sizes, in mm per em. */
  nameSizeMm?: number;
  subSizeMm?: number;
  nameLineHeightEm?: number;
  uppercaseName?: boolean;
  letterSpacingEm?: number;
  subLetterSpacingEm?: number;
  /**
   * The quote and the dates run on as one paragraph, the way a frame sets
   * them. Otherwise the dates have a line of their own above the quote.
   */
  joinSub?: boolean;
  /** The lines as the preview broke them. Wrapped here when absent. */
  nameLines?: string[];
  subLines?: string[];
  /**
   * Where the pieces go: centres in millimetres from the BOTTOM-left corner,
   * matching the builder and the admin layout tool. SVG counts Y downwards from
   * the top, so these are flipped on the way in. A piece with no position is
   * given a free spot rather than left out.
   */
  layout?: Record<string, { xMm: number; yMm: number }>;
  /**
   * "raised" means the NAME is cut from 1/8" stock as appliqué and glued proud
   * of the backer, rather than being burned into it.
   */
  letteringStyle?: LetteringPart;
  /**
   * The dates and quote carry their own setting, because a raised name over a
   * burned-in date line is the common order.
   */
  subLetteringStyle?: LetteringPart;
  /** "raised" cuts the SYMBOL from 1/8" stock as appliqué too. */
  symbolStyle?: LetteringPart;
}

/**
 * A recess drawn half a kerf inside its true size on every side.
 *
 * Clamped at zero rather than allowed to invert: a pocket narrower than the beam
 * cannot be cut at all, and a negative width would emit geometry that silently
 * traces the wrong shape instead of failing.
 */
function kerfHole(sizeMm: number, kerfMm: number): number {
  return Math.max(0, sizeMm - kerfMm);
}

/** How far a glue guide sits inside the letter it is hidden by. */
const GLUE_GUIDE_INSET_MM = 0.4;
/** Clear wood between two cut pieces, and between lettering and a cut. */
const GAP_MM = 7;
const TEXT_GAP_MM = 5;
/** Line heights the preview uses for the dates and quote. */
const SUB_LEAD_EM = 1.15;

interface Box {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

const hits = (a: Box, b: Box, gap: number) =>
  Math.abs(a.cx - b.cx) < (a.w + b.w) / 2 + gap && Math.abs(a.cy - b.cy) < (a.h + b.h) / 2 + gap;

/** One line of lettering, sized but not yet placed. */
interface SetLine {
  text: string;
  fontId: EngravingFontId;
  sizeMm: number;
  trackEm: number;
  leadMm: number;
}

/** Breaks a line of words so it stays inside `maxMm`. A long word is left whole. */
function wrapWords(
  text: string,
  fontId: EngravingFontId,
  sizeMm: number,
  trackEm: number,
  maxMm: number
): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const joined = lines.length > 0 ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length > 0 && lineWidthMm(joined, fontId, sizeMm, trackEm) <= maxMm) {
      lines[lines.length - 1] = joined;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

export function buildCutFileSvg(spec: CutFileSpec): string {
  const {
    reference,
    petName,
    hideName = false,
    dates,
    line,
    fontId,
    subFontId = fontId,
    widthMm,
    heightMm,
    round = false,
    clayDiscMm,
    vialPocketMm,
    photoApertureMm,
    collarSlotMm,
    handArt = [],
    includeOutline = true,
    kerfMm = 0,
    symbolId,
    symbolSizeMm = 20,
    nameSizeMm = 18,
    subSizeMm = 8,
    nameLineHeightEm = 1.04,
    uppercaseName = false,
    letterSpacingEm = 0,
    subLetterSpacingEm = 0.06,
    joinSub = false,
    nameLines,
    subLines,
    layout = {},
    letteringStyle = "engraved",
    subLetteringStyle = "engraved",
    symbolStyle = "engraved",
  } = spec;

  const raisedName = letteringStyle === "raised";
  const raisedSub = subLetteringStyle === "raised";
  const raisedSymbol = symbolStyle === "raised";

  const cx = widthMm / 2;
  const body: string[] = [];

  /** Layout millimetres count up from the bottom; SVG counts down from the top. */
  const placedAt = (id: string) => {
    const p = layout[id];
    return p ? { cx: p.xMm, cy: heightMm - p.yMm } : null;
  };

  /* The strip along the edge that nothing crosses: the moulding covers it on
   * a frame, and on a bare blank it keeps the wood from breaking out. A round
   * blank is worked as the square that fits inside it. */
  const edge = round
    ? widthMm * 0.15
    : boardFromMm(widthMm, heightMm).borderMm * (Math.min(widthMm, heightMm) < 90 ? 0.4 : 1);
  const inside = { left: edge, right: widthMm - edge, top: edge, bottom: heightMm - edge };
  const insideW = inside.right - inside.left;

  /* ── 1. The pieces: recesses, windows and hand-burned pictures ── */

  type Piece = { id: string; w: number; h: number; draw: (b: Box) => string | null };
  const rect = (op: string) => (b: Box) =>
    `  <rect data-op="${op}" x="${(b.cx - b.w / 2 + kerfMm / 2).toFixed(2)}" ` +
    `y="${(b.cy - b.h / 2 + kerfMm / 2).toFixed(2)}" ` +
    `width="${kerfHole(b.w, kerfMm).toFixed(2)}" height="${kerfHole(b.h, kerfMm).toFixed(2)}" ` +
    `rx="1.5" fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`;

  /** The hole follows its frame: a square one shows round an oval frame. */
  const photoWindow = (shape: PhotoWindowShape = "rect") => {
    if (shape === "rect") return rect("photo");
    return (b: Box) => {
      const rx = kerfHole(b.w, kerfMm) / 2;
      const ry = kerfHole(b.h, kerfMm) / 2;
      const [x0, x1] = [b.cx - rx, b.cx + rx].map((v) => v.toFixed(2));
      const line = `fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"`;
      if (shape === "ellipse") {
        return (
          `  <ellipse data-op="photo" cx="${b.cx.toFixed(2)}" cy="${b.cy.toFixed(2)}" ` +
          `rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" ${line}/>`
        );
      }
      const shoulder = (b.cy - ry + rx).toFixed(2);
      const foot = (b.cy + ry).toFixed(2);
      return (
        `  <path data-op="photo" d="M${x0} ${foot}V${shoulder}` +
        `A${rx.toFixed(2)} ${rx.toFixed(2)} 0 0 1 ${x1} ${shoulder}V${foot}Z" ${line}/>`
      );
    };
  };

  const pieces: Piece[] = [];
  if (clayDiscMm) {
    pieces.push({
      id: "clay",
      w: clayDiscMm,
      h: clayDiscMm,
      draw: (b) =>
        `  <circle data-op="clay" cx="${b.cx.toFixed(2)}" cy="${b.cy.toFixed(2)}" ` +
        `r="${(kerfHole(b.w, kerfMm) / 2).toFixed(2)}" fill="none" ` +
        `stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`,
    });
  }
  if (vialPocketMm) {
    pieces.push({ id: "vial", w: vialPocketMm.wMm, h: vialPocketMm.hMm, draw: rect("vial") });
  }
  if (photoApertureMm) {
    pieces.push({
      id: "photo",
      w: photoApertureMm.wMm,
      h: photoApertureMm.hMm,
      draw: photoWindow(photoApertureMm.shape),
    });
  }
  const artBoxes: { art: HandArt; box: Box }[] = [];
  for (const art of handArt) {
    pieces.push({
      id: `art-${art.kind}`,
      w: art.wMm,
      h: art.hMm,
      draw: (b) => {
        artBoxes.push({ art, box: b });
        return null;
      },
    });
  }

  /* Pieces the preview placed go exactly there. */
  const taken: Box[] = [];
  const waiting: Piece[] = [];
  for (const piece of pieces) {
    const art = handArt.find((a) => `art-${a.kind}` === piece.id);
    const at = art
      ? art.at && { cx: art.at.xMm, cy: heightMm - art.at.yMm }
      : placedAt(piece.id);
    if (!at) {
      waiting.push(piece);
      continue;
    }
    const box = { ...at, w: piece.w, h: piece.h };
    taken.push(box);
    const drawn = piece.draw(box);
    if (drawn) body.push(drawn);
  }

  /* The rest are laid out as centred rows from the top, in the order the
   * preview shows them, and stepped down past anything already there. They are
   * cut at the size they really are, so a row that does not fit wraps rather
   * than being squeezed: a smaller recess is one the clay will not go into. */
  const rows: Piece[][] = [];
  for (const piece of waiting) {
    const row = rows[rows.length - 1];
    const width = row ? row.reduce((w, p) => w + p.w + GAP_MM, 0) + piece.w : piece.w;
    if (row && width <= insideW) row.push(piece);
    else rows.push([piece]);
  }
  let rowTop = Math.max(edge, heightMm * 0.1);
  for (const row of rows) {
    const rowW = row.reduce((w, p) => w + p.w, 0) + GAP_MM * (row.length - 1);
    const rowH = Math.max(...row.map((p) => p.h));
    const boxesAt = (top: number) => {
      let x = cx - rowW / 2;
      return row.map((p) => {
        const box = { cx: x + p.w / 2, cy: top + rowH / 2, w: p.w, h: p.h };
        x += p.w + GAP_MM;
        return box;
      });
    };
    let top = rowTop;
    while (
      top + rowH < inside.bottom &&
      boxesAt(top).some((b) => taken.some((t) => hits(b, t, GAP_MM - 1)))
    ) {
      top += 2;
    }
    // Nowhere free: keep it on the board and let the proof show the clash.
    if (top + rowH >= inside.bottom) top = rowTop;
    boxesAt(top).forEach((box, i) => {
      taken.push(box);
      const drawn = row[i].draw(box);
      if (drawn) body.push(drawn);
    });
    rowTop = top + rowH + GAP_MM;
  }
  const lowestPiece = taken.reduce((low, b) => Math.max(low, b.cy + b.h / 2), 0);

  /* ── 2. The collar slots ──
   *
   * Low on the board, under the lettering, because that is where the strap
   * hangs. Clamped so the whole slot stays in the opening: cut under the
   * moulding, the strap has nothing to come out of, and cut through the edge
   * it is an open mouth the strap tears out of. */
  let collarTop = inside.bottom;
  if (collarSlotMm && collarSlotMm.spanMm > 0) {
    const half = collarSlotMm.hMm / 2;
    const wanted = collarSlotMm.yMm ? heightMm - collarSlotMm.yMm : heightMm * 0.88;
    const cy = Math.min(wanted, inside.bottom - 2 - half);
    const span = Math.min(collarSlotMm.spanMm, insideW - collarSlotMm.wMm - 2);
    collarTop = cy - half;
    for (const dir of [-1, 1]) {
      const sx = cx + (dir * span) / 2 - collarSlotMm.wMm / 2;
      body.push(
        `  <rect data-op="collar" x="${(sx + kerfMm / 2).toFixed(2)}" ` +
          `y="${(cy - half + kerfMm / 2).toFixed(2)}" ` +
          `width="${kerfHole(collarSlotMm.wMm, kerfMm).toFixed(2)}" ` +
          `height="${kerfHole(collarSlotMm.hMm, kerfMm).toFixed(2)}" ` +
          `rx="${Math.min(2, kerfHole(collarSlotMm.wMm, kerfMm) / 2).toFixed(2)}" ` +
          `fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
      );
    }
  }

  /* ── 3. The lettering ── */

  const caseOf = (t: string) => (uppercaseName ? t.toUpperCase() : t);
  const name = hideName ? "" : petName.trim();
  const datesText = dates?.trim() ?? "";
  const noteText = line?.trim() ?? "";
  const textMax = insideW - 2;

  const setName = (k: number): SetLine[] => {
    const size = nameSizeMm * k;
    const lines = nameLines ?? wrapWords(caseOf(name), fontId, size, letterSpacingEm, textMax);
    return (name ? lines : []).map((t) => ({
      text: caseOf(t),
      fontId,
      sizeMm: size,
      trackEm: letterSpacingEm,
      leadMm: size * nameLineHeightEm,
    }));
  };
  const setSub = (k: number): SetLine[] => {
    const size = subSizeMm * k;
    const of = (text: string, sizeMm: number, lines?: string[]) =>
      (lines ?? wrapWords(text, subFontId, sizeMm, subLetterSpacingEm, textMax)).map((t) => ({
        text: t,
        fontId: subFontId,
        sizeMm,
        trackEm: subLetterSpacingEm,
        leadMm: sizeMm * SUB_LEAD_EM,
      }));
    if (joinSub) return of(subParagraph(noteText, datesText), size, subLines);
    return [...of(datesText, size), ...of(noteText, size * 0.86)];
  };
  const heightOf = (lines: SetLine[]) => lines.reduce((h, l) => h + l.leadMm, 0);

  const symbolOn = !!symbolId && symbolId !== "none";
  const symbolAt = placedAt("symbol");
  const nameAt = placedAt("name");
  const subAt = placedAt("sub");

  /* Whatever has no place of its own is stacked in the clear space under the
   * pieces, and shrunk together if the stack is taller than that space. */
  const strap =
    isStrap(widthMm, heightMm) && lowestPiece === 0 && !collarSlotMm && !symbolAt && !nameAt && !subAt;
  const regionTop = (lowestPiece > 0 ? lowestPiece : inside.top) + TEXT_GAP_MM;
  const regionBottom = Math.max(regionTop + 6, collarTop - TEXT_GAP_MM);
  const stackAt = (k: number) => {
    const parts: { id: "symbol" | "name" | "sub"; h: number }[] = [];
    if (symbolOn && !symbolAt) parts.push({ id: "symbol", h: symbolSizeMm * k });
    if (name && !nameAt) parts.push({ id: "name", h: heightOf(setName(k)) });
    if ((datesText || noteText) && !subAt) parts.push({ id: "sub", h: heightOf(setSub(k)) });
    const gap = 3 * k;
    return { parts, gap, total: parts.reduce((h, p) => h + p.h, 0) + gap * Math.max(0, parts.length - 1) };
  };
  let k = 1;
  while (k > 0.35 && stackAt(k).total > regionBottom - regionTop) k -= 0.05;
  const stack = stackAt(k);
  const centre: Partial<Record<"symbol" | "name" | "sub", number>> = {};
  let y = regionTop + Math.max(0, (regionBottom - regionTop - stack.total) / 2);
  for (const part of stack.parts) {
    centre[part.id] = y + part.h / 2;
    y += part.h + stack.gap;
  }

  if (strap) {
    body.push(...strapLettering());
  } else if (symbolOn) {
    const size = symbolAt ? symbolSizeMm : symbolSizeMm * k;
    const at = symbolAt ?? { cx, cy: centre.symbol ?? heightMm / 2 };
    const group = symbolGroup(symbolId, at.cx, at.cy - size / 2, size, raisedSymbol);
    if (group) body.push(group);
  }

  /** Symbol, name and dates in one line along the middle of a strap. */
  function strapLettering(): string[] {
    const words = subParagraph(noteText, datesText);
    const nameEm = name ? lineWidthMm(caseOf(name), fontId, 1, letterSpacingEm) : 0;
    const subEm = words ? lineWidthMm(words, subFontId, 1, subLetterSpacingEm) : 0;
    const sizes = strapRow({
      widthMm,
      heightMm,
      symbolMm: symbolOn ? symbolSizeMm : 0,
      nameMm: name ? nameSizeMm : 0,
      subMm: words ? subSizeMm : 0,
      nameEm,
      subEm,
    });
    const line = (op: "name" | "sub", text: string, font: EngravingFontId, size: number, track: number) => ({
      w: lineWidthMm(text, font, size, track),
      draw: (x: number) => {
        const { d } = outlineLine(text, font, size, x, heightMm / 2 + baselineDropEm(font) * size, track);
        return d ? `  <path data-op="${op}" d="${d}" fill="${CUT_LAYERS.engrave}"/>` : null;
      },
    });
    const parts: { w: number; draw: (x: number) => string | null }[] = [];
    if (symbolOn) {
      const size = sizes.symbolMm;
      parts.push({ w: size, draw: (x) => symbolGroup(symbolId, x, heightMm / 2 - size / 2, size) });
    }
    if (name) parts.push(line("name", caseOf(name), fontId, sizes.nameMm, letterSpacingEm));
    if (words) parts.push(line("sub", words, subFontId, sizes.subMm, subLetterSpacingEm));
    let x = cx - (parts.reduce((w, p) => w + p.w, 0) + sizes.gapMm * (parts.length - 1)) / 2;
    return parts.flatMap((p) => {
      const drawn = p.draw(x + p.w / 2);
      x += p.w + sizes.gapMm;
      return drawn ? [drawn] : [];
    });
  }

  /** Draws a block of lines centred on a point, engraved or as cut letters. */
  const drawBlock = (
    op: "name" | "sub",
    lines: SetLine[],
    at: { cx: number; cy: number },
    raised: boolean
  ) => {
    let top = at.cy - heightOf(lines) / 2;
    const paths: string[] = [];
    for (const l of lines) {
      // The board is the limit whatever the sizes say: a line that runs off
      // it cannot be burned.
      const width = lineWidthMm(l.text, l.fontId, l.sizeMm, l.trackEm);
      const room = 2 * Math.min(at.cx, widthMm - at.cx) - 6;
      const size = width > room && room > 0 ? (l.sizeMm * room) / width : l.sizeMm;
      const baseline = top + l.leadMm / 2 + baselineDropEm(l.fontId) * size;
      const { d } = outlineLine(l.text, l.fontId, size, at.cx, baseline, l.trackEm);
      if (d) paths.push(d);
      top += l.leadMm;
    }
    if (paths.length === 0) return;
    const d = paths.join(" ");
    if (!raised) {
      body.push(`  <path data-op="${op}" d="${d}" fill="${CUT_LAYERS.engrave}"/>`);
      return;
    }
    // Cut, not burned: these come out as loose letters. They are drawn where
    // they will be glued, on their own layer against a separate sheet of 1/8"
    // stock, and the backer gets a faint outline to line them up on.
    const { cutD, guideD } = lettersToCut(d, GLUE_GUIDE_INSET_MM);
    if (guideD) {
      body.push(
        `  <path data-op="${op}-guide" d="${guideD}" fill="none" ` +
          `stroke="${CUT_LAYERS.score}" stroke-width="0.1"/>`
      );
    }
    body.push(
      `  <path data-op="${op}" d="${cutD}" fill="none" ` +
        `stroke="${CUT_LAYERS.applique}" stroke-width="0.1"/>`
    );
  };

  if (name && !strap) {
    drawBlock(
      "name",
      setName(nameAt ? 1 : k),
      nameAt ?? { cx, cy: centre.name ?? heightMm / 2 },
      raisedName
    );
  }
  if ((datesText || noteText) && !strap) {
    drawBlock(
      "sub",
      setSub(subAt ? 1 : k),
      subAt ?? { cx, cy: centre.sub ?? heightMm / 2 },
      raisedSub
    );
  }

  /* ── 4. The board itself, last, so everything is burned before it is free ── */
  if (includeOutline) {
    body.push(
      round
        ? `  <circle data-op="outline" cx="${(widthMm / 2).toFixed(2)}" cy="${(heightMm / 2).toFixed(2)}" ` +
            `r="${(widthMm / 2).toFixed(2)}" fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
        : `  <rect data-op="outline" x="0" y="0" width="${widthMm}" height="${heightMm}" rx="2" ` +
            `fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
    );
  }

  const missing = [
    ...new Set([
      ...unsupportedCharacters(name, fontId),
      ...unsupportedCharacters(`${datesText}${noteText}`, subFontId),
    ]),
  ];
  const warnings = [
    ...artBoxes.map(
      ({ art, box }) =>
        `NOT IN THIS FILE: the ${art.kind === "photo" ? "engraved photo" : "engraved paw print"}. ` +
        `Burn it ${art.wMm.toFixed(0)} x ${art.hMm.toFixed(0)} mm with its top-left corner ` +
        `${(box.cx - box.w / 2).toFixed(1)} mm from the left and ${(box.cy - box.h / 2).toFixed(1)} mm from the top.`
    ),
    ...(missing.length > 0
      ? [`NOT IN THIS FILE: no workshop font has ${missing.join(" ")}. Add this lettering by hand.`]
      : []),
  ];

  const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");

  /* The reference and the pet's name are the customer's own text going into an
   * XML comment. A name containing "--" or ">" ends the comment early and the
   * rest of the header becomes markup, which mattered little while this was
   * only ever downloaded and matters now that the admin parses the same file to
   * read positions back and draw it layer by layer. */
  const comment = (raw: string) => raw.replace(/-{2,}/g, "-").replace(/[<>]/g, "");

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Lasting Paws cut file — ${comment(reference)} — ${comment(petName)} — generated ${stamp} UTC
     Real size: ${widthMm} x ${heightMm} mm. Import into LightBurn at 1:1.
     Layers by colour: black = engrave (fill), red = cut, blue = score.${
       kerfMm > 0
         ? `\n     KERF COMPENSATED ${kerfMm} mm: every recess is drawn half a kerf inside` +
           `\n     its true size so it cuts to size. Do NOT add kerf again in LightBurn.`
         : ""
     }${
       raisedName || raisedSymbol || raisedSub
         ? "\n     GREEN = RAISED APPLIQUE. Run the green layer ALONE against a separate\n" +
           "     sheet of 1/8\" stock, not the backer. Whatever is on it is NOT engraved\n" +
           "     on this piece — those pieces are cut out and glued proud of it."
         : ""
     }
${warnings.map((w) => `     ${comment(w)}\n`).join("")}     All text is already outlined — no fonts required on the workshop machine. -->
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
