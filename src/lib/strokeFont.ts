/**
 * A tiny single-stroke font for engraving labels.
 *
 * The test grid is worthless unless each row and column says what it burned at, and the
 * library's text support pulls glyph outlines from Google Fonts — a network round trip and
 * a filled outline, when all this needs is a handful of digits scratched in a single pass.
 * So: digits, a few letters and a couple of symbols, drawn as polylines on a 0–1 grid and
 * scaled to whatever size the caller wants.
 *
 * Deliberately not a general-purpose font. It covers exactly the characters the grid uses,
 * and `supports()` lets callers check rather than silently dropping a character.
 */

/** Polylines on a 0..1 box, origin bottom-left, Y-up. */
type Glyph = number[][][];

const G: Record<string, Glyph> = {
  "0": [[[0, 0], [0.6, 0], [0.6, 1], [0, 1], [0, 0]]],
  "1": [[[0.15, 0.8], [0.35, 1], [0.35, 0]], [[0.08, 0], [0.62, 0]]],
  "2": [[[0, 1], [0.6, 1], [0.6, 0.55], [0, 0.45], [0, 0], [0.6, 0]]],
  "3": [[[0, 1], [0.6, 1], [0.6, 0], [0, 0]], [[0.1, 0.5], [0.6, 0.5]]],
  "4": [[[0, 1], [0, 0.45], [0.6, 0.45]], [[0.45, 1], [0.45, 0]]],
  "5": [[[0.6, 1], [0, 1], [0, 0.55], [0.6, 0.45], [0.6, 0], [0, 0]]],
  "6": [[[0.6, 1], [0, 0.75], [0, 0], [0.6, 0], [0.6, 0.45], [0, 0.45]]],
  "7": [[[0, 1], [0.6, 1], [0.25, 0]]],
  "8": [[[0, 0], [0.6, 0], [0.6, 1], [0, 1], [0, 0]], [[0, 0.5], [0.6, 0.5]]],
  "9": [[[0.6, 0.55], [0, 0.55], [0, 1], [0.6, 1], [0.6, 0], [0.1, 0]]],
  "%": [[[0, 0], [0.6, 1]], [[0.02, 0.78], [0.22, 0.78], [0.22, 1], [0.02, 1], [0.02, 0.78]], [[0.38, 0], [0.58, 0], [0.58, 0.22], [0.38, 0.22], [0.38, 0]]],
  ".": [[[0.22, 0], [0.34, 0]]],
  "-": [[[0.05, 0.5], [0.55, 0.5]]],
  "/": [[[0, 0], [0.6, 1]]],
  C: [[[0.6, 1], [0, 1], [0, 0], [0.6, 0]]],
  E: [[[0.6, 1], [0, 1], [0, 0], [0.6, 0]], [[0, 0.5], [0.45, 0.5]]],
  F: [[[0, 0], [0, 1], [0.6, 1]], [[0, 0.5], [0.45, 0.5]]],
  K: [[[0, 0], [0, 1]], [[0.6, 1], [0, 0.45], [0.6, 0]]],
  L: [[[0, 1], [0, 0], [0.6, 0]]],
  R: [[[0, 0], [0, 1], [0.6, 1], [0.6, 0.5], [0, 0.5]], [[0.2, 0.5], [0.6, 0]]],
  T: [[[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]],
  U: [[[0, 1], [0, 0], [0.6, 0], [0.6, 1]]],
  S: [[[0.6, 1], [0, 1], [0, 0.55], [0.6, 0.45], [0.6, 0], [0, 0]]],
  P: [[[0, 0], [0, 1], [0.6, 1], [0.6, 0.5], [0, 0.5]]],
  D: [[[0, 0], [0, 1], [0.45, 1], [0.6, 0.82], [0.6, 0.18], [0.45, 0], [0, 0]]],
  I: [[[0.3, 0], [0.3, 1]], [[0.1, 1], [0.5, 1]], [[0.1, 0], [0.5, 0]]],
  M: [[[0, 0], [0, 1], [0.3, 0.55], [0.6, 1], [0.6, 0]]],
  N: [[[0, 0], [0, 1], [0.6, 0], [0.6, 1]]],
  W: [[[0, 1], [0.15, 0], [0.3, 0.6], [0.45, 0], [0.6, 1]]],
  " ": [],
};

export function supports(char: string): boolean {
  return char.toUpperCase() in G;
}

export interface StrokePolyline {
  /** x,y pairs in mm, baseline at y = 0, text starting at x = 0. */
  points: [number, number][];
}

/**
 * Lays out `text` as polylines in millimetres. Unsupported characters are skipped rather
 * than drawn as a box, because a stray glyph on a test tile reads as a burn defect.
 *
 * Returns geometry, not SVG path data: the caller converts to whatever its CAM wants, and
 * this file stays free of any library's types.
 */
export function strokeText(text: string, sizeMm: number, tracking = 0.22): StrokePolyline[] {
  const advance = sizeMm * (0.6 + tracking);
  const out: StrokePolyline[] = [];
  let x = 0;
  for (const raw of text) {
    const glyph = G[raw.toUpperCase()];
    if (glyph) {
      for (const line of glyph) {
        out.push({
          points: line.map(([gx, gy]) => [x + gx * sizeMm, gy * sizeMm] as [number, number]),
        });
      }
    }
    x += advance;
  }
  return out;
}

/** Width in mm that `strokeText` will occupy, for centring and bounds. */
export function strokeTextWidth(text: string, sizeMm: number, tracking = 0.22): number {
  if (text.length === 0) return 0;
  const advance = sizeMm * (0.6 + tracking);
  return advance * text.length - sizeMm * tracking;
}
