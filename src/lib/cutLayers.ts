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
