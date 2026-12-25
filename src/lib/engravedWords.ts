import { engravableNote } from "@/lib/engravingText";
import { ENGRAVING_FONTS, type EngravingFontId } from "@/data/engraving-fonts";
import type { AdminOrderItem } from "@/lib/admin/store";

/**
 * The words that end up on a piece, and the face they are set in.
 *
 * Asked by the order endpoint, the build sheet and the cut file, and it has to
 * be one answer. A frame keeps its choices in frameConfig; everything else
 * keeps them in studioConfig; an order from before either existed has neither
 * and is set in Garamond, which is what the cut file always fell back to.
 */
export interface EngravedWords {
  name: string;
  dates: string;
  note: string;
  fontId: EngravingFontId;
}

const KNOWN_FONTS = new Set<string>(ENGRAVING_FONTS.map((f) => f.id));

export function engravedWords(
  item: Pick<AdminOrderItem, "personalization" | "frameConfig" | "studioConfig">
): EngravedWords {
  const frame = item.frameConfig;
  const chosen = frame?.fontId ?? item.studioConfig?.fontId ?? "garamond";
  const showName = frame ? frame.showText && frame.showName !== false : true;
  const showSub = frame ? frame.showText && frame.showSub !== false : true;
  const p = item.personalization;
  return {
    name: showName ? (p?.petName ?? "").trim() : "",
    dates: showSub ? (p?.dates ?? "").trim() : "",
    note: showSub ? engravableNote(p?.engravingNote) : "",
    fontId: KNOWN_FONTS.has(chosen) ? (chosen as EngravingFontId) : "garamond",
  };
}
