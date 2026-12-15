/**
 * Operation colours for the production cut file.
 *
 * These live apart from lib/cutfile.ts because that module reads font files from disk and
 * can only run on the server, while the browser needs the same three values to tell an
 * engrave from a cut when it streams a job to the laser. One source of truth, no Node.
 */
export const CUT_LAYERS = {
  engrave: "#000000",
  cut: "#ff0000",
  score: "#0000ff",
  /**
   * Raised letter appliqué, cut from a separate sheet of 1/8" stock and glued
   * proud of the backer. Its own layer because it runs on different material
   * from everything else in the file: putting it on the red cut layer would
   * also cut the blank's outline out of the letter stock.
   */
  applique: "#00a651",
} as const;

export type CutLayerRole = keyof typeof CUT_LAYERS;

/**
 * How those layers are DRAWN ON SCREEN. Not what goes in the file.
 *
 * The file's colours are the machine's contract — LightBurn maps layers by
 * exact hue and the Ray5 driver keys off the same four values — so nothing here
 * may reach a cut file. These are for the admin's layer views only.
 *
 * Two reasons they differ from the file's values:
 *
 * Pure blue on a near-black panel measures about 2.2:1, under the 3:1 that
 * WCAG 1.4.11 asks of a graphic you have to read to understand. Drawn on paper
 * in these hues, score reaches about 5.2:1.
 *
 * And red against green is the worst pairing available: red-green colour vision
 * deficiency runs around 8% of men. Cut and appliqué are the two layers that
 * must never be confused — one shapes the customer's blank, the other is cut
 * from separate stock — so they are drawn in Okabe and Ito's colour-universal
 * set, vermillion chosen to stay readable to protanopes and bluish green chosen
 * not to be taken for red or brown. Hue is never the only cue: every layer also
 * carries its own line style, a letter badge and a written label.
 */
export const LAYER_DISPLAY: Record<
  CutLayerRole,
  { ink: string; badge: string; label: string; dash?: string; hatch?: boolean; fill?: boolean }
> = {
  engrave: { ink: "#1a1310", badge: "E", label: "Engrave", fill: true },
  cut: { ink: "#d55e00", badge: "C", label: "Cut" },
  score: { ink: "#0072b2", badge: "S", label: "Score", dash: "3 2" },
  applique: { ink: "#009e73", badge: "A", label: "Appliqué", dash: "6 2 1 2", hatch: true },
};

/**
 * The order the machine runs them in, which is the order they belong in on the
 * sheet. Engrave and score before cut, because once the blank is cut free it
 * can shift and anything engraved after that lands in the wrong place.
 * Appliqué is last and apart: it is a different sheet of material.
 */
export const RUN_ORDER: CutLayerRole[] = ["engrave", "score", "cut", "applique"];

/** The paper the drawings sit on, inside the dark admin chrome. */
export const DRAWING_PAPER = "#faf7f0";
