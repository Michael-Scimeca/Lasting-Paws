import type { EngravingFontId } from "@/data/engraving-fonts";
import type { EngravingSymbolId } from "@/components/EngravingSymbols";
import type { LetteringStyle, RaisedLetterFinishId } from "@/data/lettering";

/**
 * What a customer chose for a piece that is not a frame.
 *
 * Frames travel on the order as a ModularFrameConfig. Everything else had the
 * same font, symbol, wood and raised-letter controls on the page and nothing
 * at all on the order, so the workshop received a name and a date and had to
 * ask, or guess.
 */
export interface StudioConfig {
  fontId: EngravingFontId;
  symbolId: EngravingSymbolId;
  /** Surface the preview was drawn on: a material id, and its shop name. */
  material?: string;
  materialLabel?: string;
  frameWood?: string;
  backerWood?: string;
  letteringStyle: LetteringStyle;
  raisedFinish?: RaisedLetterFinishId;
  nameScale: number;
  subScale: number;
  symbolScale: number;
  letterSpacingOffset?: number;
  subLetterSpacingOffset?: number;
  lineGapScale?: number;
  symbolGap?: number;
  subGap?: number;
  strokeThickness?: number;
  textCase?: "auto" | "none" | "uppercase" | "lowercase";
  verticalNudge?: number;
  burnDarkness?: number;
}
