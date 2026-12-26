import { ENGRAVING_FONTS, type EngravingFontId } from "@/data/engraving-fonts";
import { SUB_FONT_IN_PER_100 } from "@/data/lettering";

/**
 * How big the lettering is, in inches and em, for the piece on screen and for
 * the file that cuts it.
 *
 * The preview used to work this out for itself and the cut file used fixed
 * sizes of its own, so a customer could set the name at 140% and have it
 * burned at the default. Both ask here now.
 */
export interface LetteringScale {
  fontId: EngravingFontId;
  nameScale?: number;
  subScale?: number;
  letterSpacingOffset?: number;
  subLetterSpacingOffset?: number;
  lineGapScale?: number;
}

export function engravingFont(id: string | undefined) {
  return ENGRAVING_FONTS.find((f) => f.id === id) ?? ENGRAVING_FONTS[0];
}

/** Space between the letters of the name, in em. */
export function nameTrackingEm(l: LetteringScale): number {
  const base = Number.parseFloat(engravingFont(l.fontId).letterSpacing) || 0;
  return Math.max(-0.05, base + (l.letterSpacingOffset ?? 0));
}

/** Space between the letters of the dates and quote, in em. */
export function subTrackingEm(l: LetteringScale): number {
  return Math.max(-0.04, 0.06 + (l.subLetterSpacingOffset ?? 0));
}

/** Line height of the name, in em. */
export function nameLineHeightEm(l: LetteringScale): number {
  return Number((1.04 * ((l.lineGapScale ?? 100) / 100)).toFixed(2));
}

/** Line height of the dates and quote, in em. */
export const SUB_LINE_HEIGHT_EM = 1.15;

/**
 * Size of the name, in inches.
 *
 * Engraved type is a real laser setting, so it does not ride the frame width.
 * The only part that depends on the frame is the cap that stops a long name
 * running off the opening.
 */
export function nameSizeIn(name: string, l: LetteringScale, boardWidthIn: number): number {
  const font = engravingFont(l.fontId);
  const base = name.length > 16 ? 0.52 : name.length > 10 ? 0.62 : 0.74;
  const wanted = base * (font.sizeMultiplier ?? 1) * ((l.nameScale ?? 100) / 100);
  const longestWord = Math.max(
    1,
    ...name.split(/\s+/).filter(Boolean).map((w) => w.length)
  );
  const glyphEm = Math.max(0.42, (font.uppercase ? 0.8 : 0.63) + nameTrackingEm(l));
  const fits = (0.82 * boardWidthIn) / (longestWord * glyphEm);
  return Math.max(0.32, Math.min(wanted, fits));
}

/** Size of the dates and quote, in inches. */
export function subSizeIn(l: Pick<LetteringScale, "subScale">): number {
  return SUB_FONT_IN_PER_100 * ((l.subScale ?? 100) / 100);
}

/**
 * The face the dates and quote are set in: the name's own when it is a serif,
 * and Open Sans under a script or a display face, which would be unreadable
 * at that size.
 */
export function subFontId(fontId: EngravingFontId): EngravingFontId {
  return engravingFont(fontId).group === "serif" ? fontId : "opensans";
}

/** The quote and the dates as the one paragraph a frame sets them in. */
export function subParagraph(note: string, dates: string): string {
  return [note.trim(), dates.trim()].filter(Boolean).join(" · ");
}
