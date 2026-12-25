import fs from "node:fs";
import path from "node:path";
import * as opentype from "opentype.js";
import { SYMBOL_GEOMETRY, SYMBOL_VIEWBOX } from "@/data/engraving-symbol-paths";
import {
  getExternalSymbolAsset,
  type BuiltinEngravingSymbolId,
  type EngravingSymbolId,
} from "@/components/EngravingSymbols";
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
  raylin: "raylin-regular.otf",
  raylinbold: "raylin-bold.otf",
  barlow: "BarlowCondensed-Bold.ttf",
  montserrat: "Montserrat.ttf",
  josefin: "JosefinSans.ttf",
  opensans: "OpenSans.ttf",
  doublecaramelsans: "double-caramel-sans.otf",
  thickcondensed: "thick-condensed.otf",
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
  /* Google fonts. Converted from the site's own web files (fonts/web) and,
   * where those are variable, pinned to the weight the preview draws, so the
   * file cuts the letters the customer saw rather than falling back to
   * Garamond. */
  cormorant: "CormorantGaramond-SemiBold.ttf",
  lora: "Lora-SemiBold.ttf",
  merriweather: "Merriweather-Bold.ttf",
  bodoni: "BodoniModa-SemiBold.ttf",
  raleway: "Raleway-SemiBold.ttf",
  poppins: "Poppins-SemiBold.ttf",
  oswald: "Oswald-SemiBold.ttf",
  quicksand: "Quicksand-Bold.ttf",
  greatvibes: "GreatVibes-Regular.ttf",
  dancing: "DancingScript-Bold.ttf",
  alexbrush: "AlexBrush-Regular.ttf",
  allura: "Allura-Regular.ttf",
  pacifico: "Pacifico-Regular.ttf",
  sacramento: "Sacramento-Regular.ttf",
  parisienne: "Parisienne-Regular.ttf",
  caveat: "Caveat-Bold.ttf",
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
      `  <g ${attrs} ` +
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
    `  <g fill="${CUT_LAYERS.engrave}" stroke="none" ` +
    `transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(5)})">\n` +
    `    ${cleanedInner}\n  </g>`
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
  /**
   * Pocket for the fur vial, in millimetres, clearance already included.
   *
   * Present means the piece has a vial, so the automatic layout cuts a
   * recess for it. Absent means no vial and the file is unchanged — every
   * order without one cuts exactly as it did before this existed.
   */
  vialPocketMm?: { wMm: number; hMm: number };
  /**
   * Photo aperture, in millimetres. Present means the piece has a window.
   *
   * Cut right through, unlike the clay and vial recesses, but the outline is
   * the same job as far as the automatic layout is concerned.
   */
  photoApertureMm?: { wMm: number; hMm: number };
  /**
   * The pair of slots a collar strap threads through, and their centre-to-
   * centre span.
   *
   * Present means the piece carries a collar. Absent means it does not and the
   * file is unchanged — which is what every file did before this existed,
   * including the ones for pieces that were sold with a collar. The builder
   * has drawn a collar since the beginning and the cut file never cut the
   * slots, so those blanks came off the laser with nowhere to mount one.
   */
  collarSlotMm?: { wMm: number; hMm: number; spanMm: number };
  /** Outline of the blank, cut rather than engraved. */
  includeOutline?: boolean;
  /**
   * Measured kerf of the beam on this material, mm. Default 0 = geometry at its
   * true size, which is what every file did before this existed.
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
  nameSizeMm?: number;
  datesSizeMm?: number;
  lineSizeMm?: number;
  uppercaseName?: boolean;
  letterSpacingEm?: number;
  /**
   * The customer's own arrangement, if they moved anything.
   *
   * Centre of each piece in millimetres from the BOTTOM-left corner, matching
   * the builder and the admin layout tool. SVG counts Y downwards from the top,
   * so these are flipped on the way in — the one conversion in the chain.
   *
   * Absent means the automatic stack below, which is what almost every order
   * uses. A layout that arrives without sizes is ignored rather than guessed at.
   */
  layout?: Record<string, { xMm: number; yMm: number }>;
  /** Rendered size of each arranged piece, needed to cut it at all. */
  layoutSizes?: Record<string, { wMm: number; hMm: number }>;
  /**
   * "raised" means the NAME is cut from 1/8" stock as appliqué and glued proud
   * of the backer, rather than being burned into it.
   */
  letteringStyle?: "engraved" | "raised";
  /**
   * The dates line carries its own setting, because a raised name over a
   * burned-in date line is the common order. The quote line follows the dates:
   * the two read as one block and splitting them again buys nothing.
   */
  subLetteringStyle?: "engraved" | "raised";
  /**
   * "raised" cuts the SYMBOL from 1/8" stock as appliqué too, on the same green
   * layer as a raised name, rather than burning it into the backer.
   */
  symbolStyle?: "engraved" | "raised";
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
    vialPocketMm,
    photoApertureMm,
    collarSlotMm,
    includeOutline = true,
    kerfMm = 0,
    symbolId,
    symbolSizeMm = 14,
    nameSizeMm = 18,
    datesSizeMm = 7,
    lineSizeMm = 5.5,
    uppercaseName = false,
    letterSpacingEm = 0,
    layout,
    layoutSizes,
    letteringStyle = "engraved",
    subLetteringStyle = "engraved",
    symbolStyle = "engraved",
  } = spec;

  const raisedName = letteringStyle === "raised";
  const raisedSub = subLetteringStyle === "raised";
  const raisedSymbol = symbolStyle === "raised";
  const subLayer = raisedSub ? CUT_LAYERS.applique : CUT_LAYERS.engrave;

  const cx = widthMm / 2;
  const body: string[] = [];

  /** Layout millimetres count up from the bottom; SVG counts down from the top. */
  const flipY = (yMm: number) => heightMm - yMm;

  const arranged = layout && Object.keys(layout).length > 0 ? layout : null;

  // Everything stacks from the vertical centre of the plate.
  let y = heightMm * 0.5;

  if (arranged) {
    // A customer arrangement replaces the automatic stack entirely. Mixing the
    // two would put some pieces where they asked and others where the formula
    // wanted them, which is worse than either.
    const clay = arranged.clay;
    if (clay && clayDiscMm) {
      body.push(
        `  <circle cx="${clay.xMm.toFixed(2)}" cy="${flipY(clay.yMm).toFixed(2)}" ` +
          `r="${(kerfHole(clayDiscMm, kerfMm) / 2).toFixed(2)}" fill="none" ` +
          `stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
      );
    }

    // The vial pocket and photo aperture never appeared in the cut file before,
    // because without positions there was nowhere to put them.
    for (const id of ["vial", "photo"] as const) {
      const pos = arranged[id];
      const size = layoutSizes?.[id];
      if (!pos || !size || size.wMm <= 0 || size.hMm <= 0) continue;
      const x = pos.xMm - size.wMm / 2;
      const yTop = flipY(pos.yMm) - size.hMm / 2;
      body.push(
        `  <rect x="${(x + kerfMm / 2).toFixed(2)}" y="${(yTop + kerfMm / 2).toFixed(2)}" ` +
          `width="${kerfHole(size.wMm, kerfMm).toFixed(2)}" ` +
          `height="${kerfHole(size.hMm, kerfMm).toFixed(2)}" rx="1.5" ` +
          `fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
      );
    }

    // Lettering sits below whatever the customer left lowest, so an arrangement
    // that fills the top of the board does not have the name cut through it.
    const lowestBottom = Object.entries(arranged).reduce((lowest, [id, pos]) => {
      // The symbol is engraved or glued on, not a recess the name has to clear,
      // and the customer may well have placed it beside the lettering on
      // purpose. Letting it push the name down would undo their arrangement.
      if (id === "symbol" || id === "text" || id === "name" || id === "sub") return lowest;
      const h = id === "clay" && clayDiscMm ? clayDiscMm : layoutSizes?.[id]?.hMm ?? 0;
      return Math.max(lowest, flipY(pos.yMm) + h / 2);
    }, 0);
    const available = heightMm - lowestBottom;
    const blockHeight = nameSizeMm * 2.4;
    y = lowestBottom + Math.max(10, (available - blockHeight) / 2) + nameSizeMm * 0.75;
  } else if (clayDiscMm || vialPocketMm || photoApertureMm) {
    // The recesses are cut, not engraved, and sit above the lettering. They
    // are laid out as a centred row in the same order the preview shows, then
    // the text block is centred in whatever space is left below — otherwise
    // the lettering rides high and the bottom third of the piece reads empty.
    const GAP = 7;
    /** Nothing is cut within 10 mm of the edge. */
    const interior = widthMm - 20;

    type Piece = { wMm: number; hMm: number; round: boolean };
    const pieces: Piece[] = [];
    if (clayDiscMm) pieces.push({ wMm: clayDiscMm, hMm: clayDiscMm, round: true });
    if (vialPocketMm) pieces.push({ ...vialPocketMm, round: false });
    if (photoApertureMm) pieces.push({ ...photoApertureMm, round: false });

    // Pieces are cut at the size they really are, so a row that does not fit
    // wraps rather than being squeezed. Shrinking a recess to make the row fit
    // would mean a clay disc that will not go into its own hole.
    const rows: Piece[][] = [];
    for (const piece of pieces) {
      const current = rows[rows.length - 1];
      const widthWith = current
        ? current.reduce((w, p) => w + p.wMm + GAP, 0) + piece.wMm
        : piece.wMm;
      if (current && widthWith <= interior) current.push(piece);
      else rows.push([piece]);
    }

    let top = Math.max(12, heightMm * 0.10);
    for (const row of rows) {
      const rowW = row.reduce((w, p) => w + p.wMm, 0) + GAP * (row.length - 1);
      const rowH = row.reduce((h, p) => Math.max(h, p.hMm), 0);
      const rowCy = top + rowH / 2;
      let x = cx - rowW / 2;
      for (const p of row) {
        /* The row was laid out from the true sizes above and only the cut line
         * moves here, so taking a kerf out of a recess never shifts its
         * neighbour or re-wraps the row. */
        if (p.round) {
          body.push(
            `  <circle cx="${(x + p.wMm / 2).toFixed(2)}" cy="${rowCy.toFixed(2)}" ` +
              `r="${(kerfHole(p.wMm, kerfMm) / 2).toFixed(2)}" fill="none" ` +
              `stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
          );
        } else {
          body.push(
            `  <rect x="${(x + kerfMm / 2).toFixed(2)}" ` +
              `y="${(rowCy - p.hMm / 2 + kerfMm / 2).toFixed(2)}" ` +
              `width="${kerfHole(p.wMm, kerfMm).toFixed(2)}" ` +
              `height="${kerfHole(p.hMm, kerfMm).toFixed(2)}" rx="1.5" ` +
              `fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
          );
        }
        x += p.wMm + GAP;
      }
      top = rowCy + rowH / 2 + GAP;
    }
    const belowDisc = top - GAP;

    const available = heightMm - belowDisc;
    const blockHeight = nameSizeMm * 2.4;
    y = belowDisc + Math.max(10, (available - blockHeight) / 2) + nameSizeMm * 0.75;
  }

  /* The collar slots.
   *
   * Placed last of the cut work and low on the board, under the lettering,
   * because that is where the strap hangs in the preview and because a slot
   * above the name would have the strap lying across it.
   *
   * `y` at this point is the top of the text block, wherever the stack or the
   * customer's arrangement put it. The slots go below everything the text
   * occupies, and are then clamped to keep 10 mm of board under them: a slot
   * that runs out of the bottom edge is an open mouth, not a slot, and the
   * strap tears straight out of it.
   */
  if (collarSlotMm && collarSlotMm.spanMm > 0) {
    const textBottom = y + nameSizeMm * 1.9;
    const halfSlot = collarSlotMm.hMm / 2;
    const lowest = heightMm - 10 - halfSlot;
    const cyRaw = Math.max(textBottom + 10 + halfSlot, heightMm * 0.86);
    const cy = Math.min(cyRaw, lowest);
    const cx2 = widthMm / 2;
    for (const dir of [-1, 1]) {
      const sx = cx2 + (dir * collarSlotMm.spanMm) / 2 - collarSlotMm.wMm / 2;
      body.push(
        `  <rect x="${(sx + kerfMm / 2).toFixed(2)}" ` +
          `y="${(cy - halfSlot + kerfMm / 2).toFixed(2)}" ` +
          `width="${kerfHole(collarSlotMm.wMm, kerfMm).toFixed(2)}" ` +
          `height="${kerfHole(collarSlotMm.hMm, kerfMm).toFixed(2)}" ` +
          `rx="${Math.min(2, kerfHole(collarSlotMm.wMm, kerfMm) / 2).toFixed(2)}" ` +
          `fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
      );
    }
  }

  if (symbolId && symbolId !== "none") {
    /* The symbol can be dragged like any other piece, so an arrangement that
     * carries it wins. Without this the preview showed it where the customer
     * put it and the machine burned it centred above the name — the same
     * silent disagreement the vial and photo used to have. */
    const placed = arranged?.symbol;
    const scx = placed ? placed.xMm : cx;
    const sy = placed
      ? flipY(placed.yMm) - symbolSizeMm / 2
      : y - nameSizeMm - symbolSizeMm - 4;
    const group = symbolGroup(symbolId, scx, sy, symbolSizeMm, raisedSymbol);
    if (group) body.push(group);
  }

  const placedName = arranged?.name;
  const nameCx = placedName ? placedName.xMm : cx;
  const nameY = placedName ? flipY(placedName.yMm) + nameSizeMm * 0.35 : y;

  const name = uppercaseName ? petName.toUpperCase() : petName;
  if (name.trim()) {
    const { d } = centredTextPath(name, fontId, nameSizeMm, nameCx, nameY, letterSpacingEm);
    if (raisedName) {
      // Cut, not burned: these become loose letters. They are drawn where they
      // will be glued so the workshop can see the arrangement, but they run on
      // their own layer against a separate sheet of 1/8" stock.
      body.push(
        `  <path d="${d}" fill="none" stroke="${CUT_LAYERS.applique}" stroke-width="0.1"/>`
      );
    } else {
      body.push(`  <path d="${d}" fill="${CUT_LAYERS.engrave}"/>`);
    }
  }

  const placedSub = arranged?.sub;
  const subCx = placedSub ? placedSub.xMm : cx;
  const datesY = placedSub ? flipY(placedSub.yMm) + datesSizeMm * 0.35 : y + nameSizeMm * 0.85;
  const lineY = placedSub
    ? dates?.trim()
      ? datesY + lineSizeMm * 1.45
      : flipY(placedSub.yMm) + lineSizeMm * 0.35
    : y + nameSizeMm * 1.75;

  if (dates?.trim()) {
    const { d } = centredTextPath(dates, fontId, datesSizeMm, subCx, datesY, 0.18);
    body.push(`  <path d="${d}" fill="${subLayer}"/>`);
  }

  if (line?.trim()) {
    const { d } = centredTextPath(line, fontId, lineSizeMm, subCx, lineY, 0.02);
    body.push(`  <path d="${d}" fill="${subLayer}"/>`);
  }

  if (includeOutline) {
    body.push(
      `  <rect x="0" y="0" width="${widthMm}" height="${heightMm}" rx="2" ` +
        `fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>`
    );
  }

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
       raisedName || raisedSymbol
         ? "\n     GREEN = RAISED APPLIQUE. Run the green layer ALONE against a separate\n" +
           "     sheet of 1/8\" stock, not the backer. Whatever is on it is NOT engraved\n" +
           "     on this piece — those pieces are cut out and glued proud of it."
         : ""
     }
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
