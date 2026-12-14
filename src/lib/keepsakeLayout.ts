/**
 * Where every recess sits on the board, in millimetres.
 *
 * Until now the preview arranged its inserts with CSS percentages, which looks right but
 * says nothing a machinist can use: "41% from the left" is not a measurement you can cut
 * to. This module makes position a real property of the design — millimetres from the
 * board's bottom-left corner, the same origin the laser uses — so that arranging the piece
 * on screen and specifying it for the bench become the same act.
 *
 * Y is measured UP from the bottom edge, matching the machine's coordinate system rather
 * than the browser's. Converting once, here, is better than converting in three places
 * later and getting one of them backwards.
 */

/** 3.75" — the clay disc the keepsake pieces are sold with. */
export const DEFAULT_CLAY_DISC_MM = 95;

export type ElementKind = "clay" | "vial" | "photo" | "collar" | "text";

export interface LayoutElement {
  id: string;
  kind: ElementKind;
  label: string;
  /** Centre of the element, mm from the board's bottom-left corner. */
  xMm: number;
  yMm: number;
  widthMm: number;
  heightMm: number;
  /** Positive = recessed into the board. 0 = engraved on the surface. */
  depthMm: number;
  shape: "circle" | "rect";
  /** Cut as a through-hole rather than a pocket (the photo aperture). */
  through?: boolean;
  locked?: boolean;
}

export interface BoardSpec {
  id: string;
  label: string;
  /** Full outside size of the piece. */
  widthMm: number;
  heightMm: number;
  /** Walnut border; nothing may be cut inside this margin. */
  borderMm: number;
}

export const BOARDS: BoardSpec[] = [
  { id: "8x10", label: '8 × 10" case', widthMm: 203, heightMm: 254, borderMm: 16 },
  { id: "10x12", label: '10 × 12" case', widthMm: 254, heightMm: 305, borderMm: 18 },
  { id: "6x8", label: '6 × 8" board', widthMm: 152, heightMm: 203, borderMm: 14 },
  { id: "5x7", label: '5 × 7" slate', widthMm: 127, heightMm: 178, borderMm: 12 },
  { id: "12x14", label: '12 × 14" clinic plaque', widthMm: 305, heightMm: 356, borderMm: 20 },
];

/** The rectangle anything may occupy: the board minus its border. */
export function innerArea(board: BoardSpec) {
  return {
    minX: board.borderMm,
    minY: board.borderMm,
    maxX: board.widthMm - board.borderMm,
    maxY: board.heightMm - board.borderMm,
  };
}

/**
 * A starting arrangement that actually fits.
 *
 * The first version placed elements by offset from the centre and put the clay recess
 * partly off the board. These are packed across the usable width instead, so the default
 * layout is always cuttable even on the smallest blank.
 */
export function defaultElements(
  board: BoardSpec,
  /**
   * The clay disc this piece is actually sold with.
   *
   * It used to be squeezed to whatever was left after the vial and photo had
   * taken their share, which produced a 75 mm recess on a product shipped
   * with a 95 mm disc — a hole the disc will not go into. The disc is a
   * physical object and cannot be resized, so it is a fixed input now and the
   * arrangement bends around it.
   */
  clayDiscMm: number = DEFAULT_CLAY_DISC_MM
): LayoutElement[] {
  const a = innerArea(board);
  const usable = a.maxX - a.minX;
  const gap = 7;

  const vialW = 24;
  const photoW = Math.min(62, usable * 0.34);
  const clayW = clayDiscMm;

  // At true size the three do not always share one row — on an 8 x 10 they
  // need 191 mm of a 171 mm opening. Rather than compress them into a row
  // that cannot be cut, the overflow wraps onto a second row, which is what
  // the cut file does with the same pieces.
  const packed: { id: "clay" | "vial" | "photo"; w: number; h: number }[] = [
    { id: "clay", w: clayW, h: clayW },
    { id: "vial", w: vialW, h: 56 },
    { id: "photo", w: photoW, h: 56 },
  ];
  const rows: (typeof packed)[] = [];
  for (const piece of packed) {
    const current = rows[rows.length - 1];
    const widthWith = current
      ? current.reduce((w, p) => w + p.w + gap, 0) + piece.w
      : piece.w;
    if (current && widthWith <= usable) current.push(piece);
    else rows.push([piece]);
  }

  const centres = new Map<string, { x: number; y: number }>();
  let rowTop = a.maxY - 4;
  for (const row of rows) {
    const rowW = row.reduce((w, p) => w + p.w, 0) + gap * (row.length - 1);
    const rowH = row.reduce((h, p) => Math.max(h, p.h), 0);
    const cy = rowTop - rowH / 2;
    let x = board.widthMm / 2 - rowW / 2;
    for (const p of row) {
      centres.set(p.id, { x: x + p.w / 2, y: cy });
      x += p.w + gap;
    }
    rowTop = cy - rowH / 2 - gap;
  }
  const clayX = centres.get("clay")!.x;
  const vialX = centres.get("vial")!.x;
  const photoX = centres.get("photo")!.x;

  const strapW = Math.min(150, usable - 8);

  // Rounding each position to a whole millimetre can push an element half a millimetre
  // past the border, so the defaults go through the same clamp a drag does.
  return clampAll(board, [
    {
      id: "clay",
      kind: "clay",
      label: "Clay paw recess",
      xMm: Math.round(clayX),
      yMm: Math.round(centres.get("clay")!.y),
      widthMm: Math.round(clayW),
      heightMm: Math.round(clayW),
      depthMm: 4,
      shape: "circle",
    },
    {
      id: "vial",
      kind: "vial",
      label: "Fur vial pocket",
      xMm: Math.round(vialX),
      yMm: Math.round(centres.get("vial")!.y),
      widthMm: vialW,
      heightMm: 56,
      depthMm: 12,
      shape: "rect",
    },
    {
      id: "photo",
      kind: "photo",
      label: "Photo aperture",
      xMm: Math.round(photoX),
      yMm: Math.round(centres.get("photo")!.y),
      widthMm: Math.round(photoW),
      heightMm: 56,
      depthMm: 3,
      shape: "rect",
      through: true,
    },
    {
      id: "collar",
      kind: "collar",
      label: "Collar slots",
      xMm: Math.round(board.widthMm / 2),
      yMm: Math.round(a.minY + 28),
      widthMm: Math.round(strapW),
      heightMm: 20,
      depthMm: 0,
      shape: "rect",
    },
    {
      id: "text",
      kind: "text",
      label: "Engraving block",
      xMm: Math.round(board.widthMm / 2),
      yMm: Math.round(a.minY + 78),
      widthMm: Math.round(strapW),
      heightMm: 44,
      depthMm: 0,
      shape: "rect",
    },
  ]);
}

function clampAll(board: BoardSpec, els: LayoutElement[]): LayoutElement[] {
  return els.map((el) => clampToBoard(el, board));
}

/** Keeps an element inside the border, snapped to whole millimetres. */
export function clampToBoard(el: LayoutElement, board: BoardSpec): LayoutElement {
  const a = innerArea(board);
  const halfW = el.widthMm / 2;
  const halfH = el.heightMm / 2;
  return {
    ...el,
    xMm: Math.round(Math.min(Math.max(el.xMm, a.minX + halfW), a.maxX - halfW)),
    yMm: Math.round(Math.min(Math.max(el.yMm, a.minY + halfH), a.maxY - halfH)),
  };
}

export interface LayoutWarning {
  severity: "blocking" | "advisory";
  message: string;
}

const MIN_WALL_MM = 6;

/**
 * Checks the arrangement is actually cuttable.
 *
 * Two recesses that overlap are not a layout, they are one bigger hole; and a wall thinner
 * than about 6 mm between two pockets will break out of 6 mm ply when the second pass goes
 * through. Both are cheap to catch here and expensive to discover on the bench.
 */
export function checkLayout(elements: LayoutElement[], board: BoardSpec): LayoutWarning[] {
  const out: LayoutWarning[] = [];
  const a = innerArea(board);

  for (const el of elements) {
    const l = el.xMm - el.widthMm / 2;
    const r = el.xMm + el.widthMm / 2;
    const b = el.yMm - el.heightMm / 2;
    const t = el.yMm + el.heightMm / 2;
    if (l < a.minX || r > a.maxX || b < a.minY || t > a.maxY) {
      out.push({
        severity: "blocking",
        message: `${el.label} crosses the ${board.borderMm} mm border and would cut into the frame.`,
      });
    }
  }

  const cuts = elements.filter((e) => e.depthMm > 0 || e.through);
  for (let i = 0; i < cuts.length; i++) {
    for (let j = i + 1; j < cuts.length; j++) {
      const A = cuts[i];
      const B = cuts[j];
      const gapX = Math.abs(A.xMm - B.xMm) - (A.widthMm + B.widthMm) / 2;
      const gapY = Math.abs(A.yMm - B.yMm) - (A.heightMm + B.heightMm) / 2;
      const gap = Math.max(gapX, gapY);
      if (gap < 0) {
        out.push({
          severity: "blocking",
          message: `${A.label} overlaps ${B.label} — they would cut as one opening.`,
        });
      } else if (gap < MIN_WALL_MM) {
        out.push({
          severity: "advisory",
          message: `Only ${gap.toFixed(
            1
          )} mm of wood between ${A.label} and ${B.label}. Under ${MIN_WALL_MM} mm it can break out.`,
        });
      }
    }
  }

  return out;
}

export interface CutRow {
  label: string;
  /** Bottom-left of the element's bounding box, mm from the board's bottom-left. */
  originXMm: number;
  originYMm: number;
  centreXMm: number;
  centreYMm: number;
  sizeMm: string;
  depthMm: number;
  operation: string;
}

/** The arrangement as a table someone can cut from. */
export function toCutList(elements: LayoutElement[]): CutRow[] {
  return elements.map((el) => ({
    label: el.label,
    originXMm: Math.round((el.xMm - el.widthMm / 2) * 10) / 10,
    originYMm: Math.round((el.yMm - el.heightMm / 2) * 10) / 10,
    centreXMm: Math.round(el.xMm * 10) / 10,
    centreYMm: Math.round(el.yMm * 10) / 10,
    sizeMm:
      el.shape === "circle"
        ? `Ø ${el.widthMm} mm`
        : `${el.widthMm} × ${el.heightMm} mm`,
    depthMm: el.depthMm,
    operation: el.through
      ? "Through cut"
      : el.depthMm > 0
        ? `Pocket ${el.depthMm} mm deep`
        : "Surface engrave",
  }));
}

/**
 * A true-size SVG of the arrangement, in the same colour convention the rest of the shop
 * uses: red cuts, black engraves. It drops straight into the Ray5 panel.
 */
export function layoutToSvg(elements: LayoutElement[], board: BoardSpec): string {
  const body: string[] = [];
  // SVG's Y grows downward; the layout's grows up. Flip once, here.
  const flip = (yMm: number, hMm: number) => board.heightMm - yMm - hMm / 2;

  body.push(
    `  <rect x="0" y="0" width="${board.widthMm}" height="${board.heightMm}" fill="none" stroke="#ff0000" stroke-width="0.1"/>`
  );

  for (const el of elements) {
    const y = flip(el.yMm, el.heightMm);
    if (el.kind === "text") {
      body.push(
        `  <rect x="${el.xMm - el.widthMm / 2}" y="${y}" width="${el.widthMm}" height="${el.heightMm}" fill="none" stroke="#0000ff" stroke-width="0.1" stroke-dasharray="3 2"/>`
      );
      continue;
    }
    const stroke = el.through || el.depthMm > 0 ? "#ff0000" : "#000000";
    if (el.shape === "circle") {
      body.push(
        `  <circle cx="${el.xMm}" cy="${board.heightMm - el.yMm}" r="${el.widthMm / 2}" fill="none" stroke="${stroke}" stroke-width="0.1"/>`
      );
    } else {
      body.push(
        `  <rect x="${el.xMm - el.widthMm / 2}" y="${y}" width="${el.widthMm}" height="${el.heightMm}" fill="none" stroke="${stroke}" stroke-width="0.1"/>`
      );
    }
  }

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${board.widthMm}mm" height="${board.heightMm}mm" viewBox="0 0 ${board.widthMm} ${board.heightMm}">`,
    ...body,
    `</svg>`,
  ].join("\n");
}
