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
} as const;

export type CutLayerRole = keyof typeof CUT_LAYERS;
