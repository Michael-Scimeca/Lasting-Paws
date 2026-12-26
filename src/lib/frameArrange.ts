/**
 * Customer-side layout arrangement.
 *
 * The product preview lays its elements out with flexbox — `.interior` is a
 * column, `.topRow` is `space-evenly` — which is exactly why the control panel
 * says "Layout adjusts automatically". Flow layout has no notion of a position,
 * so there is nothing for a customer to drag.
 *
 * Rather than rewrite the preview to be absolutely positioned for everyone,
 * arrangement is opt-in. Until a customer arranges anything, the flex path runs
 * untouched and nothing about the existing preview changes. The moment they do,
 * we seed positions from where the elements are *already* sitting and switch
 * that piece to absolute placement, so the layout never jumps under their hand.
 *
 * Positions are stored as the centre of each element in millimetres from the
 * board's bottom-left corner — the same origin and units the admin cut list and
 * the Ray5 itself use. A customer's arrangement is therefore already in the
 * machine's coordinate space; it needs no translation to be cut.
 */

import { defaultElements, innerArea, type BoardSpec } from "./keepsakeLayout";

/**
 * Centre of each arranged element, mm from the board's bottom-left corner.
 *
 * `wPct`/`hPct` are the piece's rendered size as a percentage of the interior
 * box. They exist because absolute placement takes a slot out of the flex row
 * that was sizing it, so without an explicit size the photo frame collapses to
 * its intrinsic image size and the clay disc balloons. Recording the size at
 * the moment of the first drag keeps every piece exactly as it already looked.
 *
 * They are presentation only. `serializeLayout` reads position alone, so the
 * cut file still takes its dimensions from the workshop's own size table.
 */
export type LayoutMm = Record<
  string,
  {
    xMm: number;
    yMm: number;
    /** Artwork size as a share of its slot, for pinning the remove badge. */
    artWPct?: number;
    artHPct?: number;
    /** Rendered width/height in mm for variable-size items like lettering. */
    wMm?: number;
    hMm?: number;
  }
>;

/** A line-broken block of lettering, centred on its own middle. */
export interface PlacedText {
  xMm: number;
  yMm: number;
  /** The words as the preview broke them. */
  lines: string[];
}

/** Every piece as the preview drew it: centres, mm from the bottom-left. */
export interface PlacedMm {
  clay?: { xMm: number; yMm: number };
  vial?: { xMm: number; yMm: number };
  photo?: { xMm: number; yMm: number };
  symbol?: { xMm: number; yMm: number };
  /** `spanMm` is the distance between the two slots, centre to centre. */
  collar?: { xMm: number; yMm: number; spanMm?: number };
  name?: PlacedText;
  sub?: PlacedText;
}

export type ArrangeId = "clay" | "vial" | "photo" | "collar" | "text" | "symbol" | "name" | "sub";

/**
 * Wood left standing between two recesses.
 *
 * Under 6 mm the wall between two pockets is fragile enough to blow out while
 * the second one is cut, so this is the bench's figure rather than a cautious
 * guess. It can be enforced because the default spacing was opened up to
 * clear it: at the old 0.2" gap the stock arrangement itself came out red,
 * and a warning that is wrong the moment the page loads is one customers
 * learn to scroll past.
 */
export const MIN_WALL_MM = 6;

/**
 * Clearance between an engraved mark and a recess.
 *
 * Engraving runs right up to a pocket quite happily — it is a burn on the
 * surface, not a cut through it — so the only thing that fails here is a
 * symbol sitting on top of a hole, where there is no surface left to burn.
 */
export const MIN_ENGRAVE_CLEARANCE_MM = 1;

/**
 * The preview knows its piece as inches and millimetres, not as one of the
 * admin tool's fixed blanks, so the board is derived from the variant.
 *
 * The border scales with the piece: a 12" plaque carries a wider moulding than
 * a 5" slate, and a fixed margin would either waste the small ones or let the
 * large ones cut too close to the edge.
 */
export function boardFromMm(widthMm: number, heightMm: number): BoardSpec {
  const borderMm = Math.round(Math.min(widthMm, heightMm) * 0.078);
  return {
    id: `${widthMm}x${heightMm}`,
    label: `${widthMm} × ${heightMm} mm`,
    widthMm,
    heightMm,
    borderMm: Math.max(10, Math.min(22, borderMm)),
  };
}

/**
 * Where an arranged element sits inside the interior box, as percentages.
 *
 * The interior div spans the inner area (the board minus its border), so the
 * mapping is against those bounds rather than the whole board. Y is flipped:
 * layout millimetres count up from the bottom, CSS counts down from the top.
 */
export function toInteriorPercent(board: BoardSpec, pos: { xMm: number; yMm: number }) {
  const a = innerArea(board);
  const w = a.maxX - a.minX;
  const h = a.maxY - a.minY;
  if (w <= 0 || h <= 0) return { leftPct: 50, topPct: 50 };
  return {
    leftPct: ((pos.xMm - a.minX) / w) * 100,
    topPct: ((a.maxY - pos.yMm) / h) * 100,
  };
}

/**
 * The same composition on another board.
 *
 * Positions are absolute millimetres, so holding them across a size change
 * pulls an arrangement apart. Rescaling through the usable area keeps its
 * proportions.
 */
export function rescaleLayout(layout: LayoutMm, fromBoard: BoardSpec, toBoard: BoardSpec): LayoutMm {
  const from = innerArea(fromBoard);
  const to = innerArea(toBoard);
  const fw = from.maxX - from.minX;
  const fh = from.maxY - from.minY;
  if (fw <= 0 || fh <= 0) return layout;
  const sx = (to.maxX - to.minX) / fw;
  const sy = (to.maxY - to.minY) / fh;
  return Object.fromEntries(
    Object.entries(layout).map(([id, pos]) => [
      id,
      {
        ...pos,
        xMm: Math.round(to.minX + (pos.xMm - from.minX) * sx),
        yMm: Math.round(to.minY + (pos.yMm - from.minY) * sy),
      },
    ])
  );
}

/** Inverse of `toInteriorPercent`, used while dragging. */
export function fromInteriorPercent(board: BoardSpec, leftPct: number, topPct: number) {
  const a = innerArea(board);
  const w = a.maxX - a.minX;
  const h = a.maxY - a.minY;
  return {
    xMm: a.minX + (leftPct / 100) * w,
    yMm: a.maxY - (topPct / 100) * h,
  };
}

/**
 * Keep an element inside the border, accounting for its own size.
 *
 * `halfW`/`halfH` are half the element's rendered size in millimetres. Clamping
 * the centre alone would let a wide collar strap hang past the moulding even
 * though its midpoint sat legally inside it.
 */
export function clampMm(
  board: BoardSpec,
  pos: { xMm: number; yMm: number },
  halfW: number,
  halfH: number
): { xMm: number; yMm: number } {
  const a = innerArea(board);
  const minX = a.minX + halfW;
  const maxX = a.maxX - halfW;
  const minY = a.minY + halfH;
  const maxY = a.maxY - halfH;
  return {
    // An element wider than the usable area has no legal range at all; centring
    // it is the only honest answer, and the size warning covers the rest.
    xMm: minX > maxX ? (a.minX + a.maxX) / 2 : Math.min(maxX, Math.max(minX, pos.xMm)),
    yMm: minY > maxY ? (a.minY + a.maxY) / 2 : Math.min(maxY, Math.max(minY, pos.yMm)),
  };
}

/** Round to whole millimetres — the resolution the cut file is specified at. */
export function roundMm(pos: { xMm: number; yMm: number }) {
  return { xMm: Math.round(pos.xMm), yMm: Math.round(pos.yMm) };
}

/**
 * Do two arranged elements overlap?
 *
 * Checked as rectangles with a small gap, because two recesses cut flush
 * against each other leave a wall of wood too thin to survive the cut.
 */
export function overlaps(
  a: { xMm: number; yMm: number; wMm: number; hMm: number },
  b: { xMm: number; yMm: number; wMm: number; hMm: number },
  gapMm = 4
) {
  return (
    Math.abs(a.xMm - b.xMm) * 2 < a.wMm + b.wMm + gapMm * 2 &&
    Math.abs(a.yMm - b.yMm) * 2 < a.hMm + b.hMm + gapMm * 2
  );
}

export interface ShapedBox {
  xMm: number;
  yMm: number;
  wMm: number;
  hMm: number;
  /** True for the clay recess, which is a disc and not the square it fits in. */
  round?: boolean;
}

/**
 * Clearance between two pieces, respecting the shape each one actually is.
 *
 * `overlaps` above treats everything as an axis-aligned rectangle, which is
 * right for the pockets but badly wrong for the clay. A 95 mm disc inscribed
 * in a 95 mm square leaves about 14 mm of empty board in each corner, and the
 * box test claimed all of it: a symbol tucked into the corner beside the disc,
 * plainly clear of the clay with room to spare, came back as a collision.
 * Nothing was overlapping — the rectangle was.
 *
 * Round against round compares centre distance to the two radii. Round against
 * rectangle takes the closest point on the rectangle to the centre, which is
 * the standard circle/AABB test and is exact for a disc.
 */
export function overlapsShaped(a: ShapedBox, b: ShapedBox, gapMm = 4): boolean {
  if (a.round && b.round) {
    const dx = a.xMm - b.xMm;
    const dy = a.yMm - b.yMm;
    return Math.hypot(dx, dy) < a.wMm / 2 + b.wMm / 2 + gapMm;
  }
  if (a.round || b.round) {
    const c = a.round ? a : b;
    const r = a.round ? b : a;
    const radius = c.wMm / 2;
    // Distance from the disc's centre to the nearest point of the rectangle.
    const dx = Math.max(Math.abs(c.xMm - r.xMm) - r.wMm / 2, 0);
    const dy = Math.max(Math.abs(c.yMm - r.yMm) - r.hMm / 2, 0);
    return Math.hypot(dx, dy) < radius + gapMm;
  }
  return overlaps(a, b, gapMm);
}

/**
 * Turn a customer arrangement into the compact string the cut-file endpoint
 * reads: `clay:54,197,75,75;vial:110,197,24,56`.
 *
 * The customer only ever chose positions — sizes come from the same
 * `defaultElements` table the admin cut list uses, so a piece is cut at the
 * size the workshop expects for that blank rather than whatever the browser
 * happened to render it at. One source of truth for dimensions, one for
 * position, and the two meet here.
 *
 * Returns undefined when nothing was arranged, which keeps the parameter off
 * the URL entirely and leaves the automatic layout in charge.
 */
export function serializeLayout(
  widthMm: number,
  heightMm: number,
  layout: LayoutMm | undefined,
  /**
   * Real recess sizes that override the generic defaults.
   *
   * The fur vial is the reason this exists. `defaultElements` assumes one
   * 24 x 56 mm bottle, but cork vials are sold in a ladder of sizes and the
   * customer picks one. Cutting the generic pocket would leave a 1 ml bottle
   * rattling in a hole twice its size, so the chosen pocket comes through
   * here and wins.
   */
  sizeOverrides?: Partial<Record<string, { w: number; h: number }>>
): string | undefined {
  if (!layout || Object.keys(layout).length === 0) return undefined;
  const board = boardFromMm(widthMm, heightMm);
  const sizes = new Map(
    defaultElements(board).map((el) => [el.id, { w: el.widthMm, h: el.heightMm }])
  );

  const parts: string[] = [];
  // The symbol and lettering are draggable too; their sizes depend on the
  // chosen art/font/scale, so they come from sizeOverrides or the measured box.
  for (const id of ["clay", "vial", "photo", "symbol", "name", "sub"] as const) {
    const pos = layout[id];
    const measured =
      (id === "name" || id === "sub") && pos?.wMm && pos?.hMm
        ? { w: pos.wMm, h: pos.hMm }
        : undefined;
    const size = sizeOverrides?.[id] ?? sizes.get(id) ?? measured;
    if (!pos || !size) continue;
    parts.push(
      `${id}:${Math.round(pos.xMm)},${Math.round(pos.yMm)},${Math.round(size.w)},${Math.round(size.h)}`
    );
  }
  return parts.length > 0 ? parts.join(";") : undefined;
}


/**
 * Does a piece cross the frame border?
 *
 * Dragging no longer clamps — a customer who pushes the photo under the
 * moulding should see that it cannot be made, not feel the piece stick to an
 * invisible wall with no explanation. The arrangement is marked instead.
 */
export function outOfBounds(
  board: BoardSpec,
  pos: { xMm: number; yMm: number },
  halfW: number,
  halfH: number
): boolean {
  const a = innerArea(board);
  return (
    pos.xMm - halfW < a.minX ||
    pos.xMm + halfW > a.maxX ||
    pos.yMm - halfH < a.minY ||
    pos.yMm + halfH > a.maxY
  );
}
