import type { AdminOrderItem } from "@/lib/admin/store";
import type { EngravingFontId } from "@/data/engraving-fonts";
import { collarSlotsMm } from "@/data/collarSlots";
import { DEFAULT_FUR_VIAL_ID, getFurVial, vialPocketMm } from "@/data/furVials";
import { isRaisedSafeSymbol } from "@/data/lettering";
import { elementsForProduct } from "@/data/product-elements";
import { engravableNote } from "./engravingText";
import type { PlacedMm } from "./frameArrange";
import {
  nameLineHeightEm,
  nameSizeIn,
  nameTrackingEm,
  subFontId,
  subParagraph,
  subSizeIn,
  subTrackingEm,
  type LetteringScale,
} from "./letteringSize";
import { engravedPhotoSizeMm, inkPawMm, photoWindowMm } from "./handArt";
import { parsePrintSizeMm } from "./measurement";
import { symbolSizeMmFor } from "./symbolLegibility";

/**
 * One order line, turned into the query that builds its cut file.
 *
 * The product page, the admin's build sheet, the export panel, the burn
 * planner and the share link each used to assemble this for themselves, and
 * each left something different out: one lost the font, one cut a window for
 * a photo that is engraved, one had only six board sizes to choose from. They
 * all call this now, so there is one answer to "what does this order cut".
 */
export type CutJobItem = Pick<
  AdminOrderItem,
  "productSlug" | "personalization" | "frameConfig" | "studioConfig" | "frameDimensions"
>;

export interface CutJobOptions {
  /** Measured strap thickness from the workshop settings. */
  strapThicknessMm?: number;
  kerfMm?: number;
  /** Export on a different board than the one ordered. */
  sizeMm?: { widthMm: number; heightMm: number };
  /** Workshop overrides; leave out to cut what the customer chose. */
  fontId?: EngravingFontId;
  symbolId?: string;
  /** Clay recess diameter; 0 leaves it out. */
  discMm?: number;
}

/** What the finished piece is made of, which the file is then checked against. */
export interface CutJobPieces {
  clay: boolean;
  vial: boolean;
  photo: boolean;
  collar: boolean;
  /** Burned from artwork the cut file does not hold. */
  engravedPhoto: boolean;
  engravedPaw: boolean;
  /** A box made and glued on, with no pocket cut for it. */
  furBox: boolean;
}

/**
 * The parts this order really has.
 *
 * A saved build can carry switches for parts the product cannot take, because
 * the builder hides them rather than turning them off, so the product decides.
 */
export function cutJobPieces(item: CutJobItem): CutJobPieces {
  const c = item.frameConfig;
  const can = elementsForProduct(item.productSlug ?? "");
  const clay = !!c && can.clay && c.showClay;
  const photo = !!c && can.photo && c.showPhoto;
  const fur = !!c && can.vial && c.showVial;
  return {
    clay: clay && c.pawMode !== "ink",
    engravedPaw: clay && c.pawMode === "ink",
    photo: photo && c.photoFinish !== "engraved",
    engravedPhoto: photo && c.photoFinish === "engraved",
    vial: fur && c.furStyle !== "twine-box",
    furBox: fur && c.furStyle === "twine-box",
    collar: !!c && can.collar && c.showCollar,
  };
}

/** The board this order is for, or the sheet's own default when it is unknown. */
export function cutJobBoard(item: CutJobItem): { widthMm: number; heightMm: number } {
  const d = item.frameDimensions;
  return d?.widthMm && d?.heightMm
    ? { widthMm: d.widthMm, heightMm: d.heightMm }
    : { widthMm: 203, heightMm: 254 };
}

/** The clay recess this order needs, in mm. The customer's measurement wins. */
export function cutJobDiscMm(item: CutJobItem): number | undefined {
  if (!cutJobPieces(item).clay) return undefined;
  const mm = parsePrintSizeMm(item.personalization?.pawMeasurement) ?? item.frameDimensions?.clayDiscMm;
  return mm ? Math.round(mm) : undefined;
}

const sameWords = (lines: string[], text: string) => {
  const flat = (s: string) => s.replace(/\s+/g, "").toLowerCase();
  return flat(lines.join("")) === flat(text);
};

const mm = (n: number) => String(Math.round(n * 10) / 10);

export function cutQueryForItem(
  reference: string,
  item: CutJobItem,
  options: CutJobOptions = {}
): string {
  const c = item.frameConfig;
  const s = item.studioConfig;
  const words = item.personalization;
  const has = cutJobPieces(item);
  const ordered = cutJobBoard(item);
  const board = options.sizeMm ?? ordered;
  /* Positions belong to the board they were arranged on. On any other size the
   * file lays the pieces out itself. */
  const asOrdered =
    Math.abs(board.widthMm - ordered.widthMm) <= 1 &&
    Math.abs(board.heightMm - ordered.heightMm) <= 1;

  const fontId = options.fontId ?? c?.fontId ?? s?.fontId ?? "garamond";
  const scale: LetteringScale = { ...(c ?? s ?? {}), fontId };

  const petName = words?.petName?.trim() ?? "";
  const name = !c || (c.showText && c.showName !== false) ? petName : "";
  const showSub = !c || (c.showText && c.showSub !== false);
  const dates = showSub ? (words?.dates?.trim() ?? "") : "";
  /* Anything in the note that was a message to the workshop comes out first:
   * from here on it is burned. */
  const note = showSub ? engravableNote(words?.engravingNote) : "";

  const q = new URLSearchParams({
    ref: reference,
    pet: petName,
    font: fontId,
    w: String(board.widthMm),
    h: String(board.heightMm),
  });
  if (item.frameDimensions?.isRound) q.set("round", "1");
  if (petName && !name) q.set("noname", "1");
  if (dates) q.set("dates", dates);
  if (note) q.set("line", note);

  q.set("nameMm", mm(nameSizeIn(name || petName, scale, board.widthMm / 25.4) * 25.4));
  q.set("subMm", mm(subSizeIn(scale) * 25.4));
  q.set("track", nameTrackingEm(scale).toFixed(3));
  q.set("subTrack", subTrackingEm(scale).toFixed(3));
  q.set("lead", String(nameLineHeightEm(scale)));
  q.set("subFont", subFontId(fontId));
  // A frame sets the quote and the dates as one paragraph; a plaque stacks them.
  if (c) q.set("sub", "joined");

  const symbolId = options.symbolId ?? c?.symbolId ?? s?.symbolId;
  const symbolOn = !!symbolId && symbolId !== "none" && (!c || c.showText || !!options.symbolId);
  const symbolMm = symbolOn ? symbolSizeMmFor(symbolId, (c ?? s)?.symbolScale) : 0;
  if (symbolOn) {
    q.set("symbol", symbolId);
    q.set("symbolMm", String(symbolMm));
    if (c?.symbolStyle === "raised" && isRaisedSafeSymbol(symbolId, symbolMm)) {
      q.set("symStyle", "raised");
    }
  }
  if ((c ?? s)?.letteringStyle === "raised" || (!c && !s && words?.letteringStyle === "raised")) {
    q.set("style", "raised");
  }
  if (c?.subLetteringStyle === "raised") q.set("subStyle", "raised");

  /* The recesses, at the size of the thing that goes in them. */
  const sizes: Partial<Record<string, { w: number; h: number }>> = {};
  const disc = options.discMm ?? cutJobDiscMm(item);
  if (disc && disc > 0) {
    q.set("disc", String(Math.round(disc)));
    sizes.clay = { w: disc, h: disc };
  }
  if (has.vial && c) {
    const pocket = vialPocketMm(getFurVial(c.vialSizeId ?? DEFAULT_FUR_VIAL_ID));
    sizes.vial = { w: Math.round(pocket.widthMm), h: Math.round(pocket.heightMm) };
    q.set("vial", `${sizes.vial.w}x${sizes.vial.h}`);
  }
  if (has.photo && c) {
    const window = photoWindowMm(c.photoFrameStyle, board.heightMm);
    sizes.photo = { w: window.w, h: window.h };
    q.set("photo", `${window.w}x${window.h}${window.shape === "rect" ? "" : `,${window.shape}`}`);
  }
  if (has.collar) {
    const slots = collarSlotsMm(board.widthMm, undefined, options.strapThicknessMm);
    const seen = asOrdered ? c?.placedMm?.collar : undefined;
    const spanMm = Math.min(seen?.spanMm ?? slots.spanMm, board.widthMm - 20 - slots.wMm);
    q.set("collar", [slots.wMm, slots.hMm, spanMm, ...(seen ? [seen.yMm] : [])].join(","));
  }

  /* Artwork the workshop burns from a picture. The file cannot hold it, so it
   * says where it goes and the lettering keeps out of its way. */
  const art: string[] = [];
  const spot = (id: "clay" | "photo") =>
    asOrdered ? (c?.layoutMm?.[id] ?? c?.placedMm?.[id]) : undefined;
  if (has.engravedPhoto && c) {
    const size = engravedPhotoSizeMm(c.photoFrameStyle, board.heightMm);
    const at = spot("photo");
    art.push(`photo:${mm(size.w)}x${mm(size.h)}${at ? `@${mm(at.xMm)},${mm(at.yMm)}` : ""}`);
  }
  if (has.engravedPaw) {
    const at = spot("clay");
    const paw = inkPawMm(board.heightMm);
    art.push(`paw:${paw}x${paw}${at ? `@${mm(at.xMm)},${mm(at.yMm)}` : ""}`);
  }
  if (art.length > 0) q.set("art", art.join(";"));

  if (asOrdered && c) {
    const placed: PlacedMm = c.placedMm ?? {};
    const parts: string[] = [];
    const put = (id: string, size: { w: number; h: number } | undefined, from: "clay" | "vial" | "photo" | "symbol" | "name" | "sub") => {
      // Where a piece was dragged to wins over where the preview had it rest.
      const at = c.layoutMm?.[from] ?? placed[from];
      if (at && size) parts.push(`${id}:${mm(at.xMm)},${mm(at.yMm)},${mm(size.w)},${mm(size.h)}`);
    };
    put("clay", sizes.clay, "clay");
    put("vial", sizes.vial, "vial");
    put("photo", sizes.photo, "photo");
    if (symbolOn) put("symbol", { w: symbolMm, h: symbolMm }, "symbol");
    /* Lettering has no fixed size, so it is placed by its middle. */
    if (name) put("name", { w: 1, h: 1 }, "name");
    if (dates || note) put("sub", { w: 1, h: 1 }, "sub");
    if (parts.length > 0) q.set("layout", parts.join(";"));

    if (!options.fontId || options.fontId === c.fontId) {
      if (name && placed.name && sameWords(placed.name.lines, name)) {
        q.set("nameLines", placed.name.lines.join("\n"));
      }
      if (placed.sub && sameWords(placed.sub.lines, subParagraph(note, dates))) {
        q.set("subLines", placed.sub.lines.join("\n"));
      }
    }
  }

  if (options.kerfMm && options.kerfMm > 0) q.set("kerf", String(options.kerfMm));
  return q.toString();
}
