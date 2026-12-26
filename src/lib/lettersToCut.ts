import { FillRule, JoinType, EndType, inflatePaths, simplifyPaths, union, type Paths64 } from "clipper2-ts";

/**
 * Lettering as pieces of wood rather than as ink.
 *
 * A script face draws each letter on its own and lets the strokes overlap.
 * Burned, that is invisible; cut, the laser follows every letter's own edge
 * and saws the word apart where the strokes cross. Merging the outlines first
 * leaves one edge round the whole word, so joined letters stay joined.
 */

/** Work in 0.001 mm so the integer maths loses nothing the beam could show. */
const SCALE = 1000;
/** How far a flattened curve may sit from the true one, in mm. */
const TOLERANCE_MM = 0.02;

interface Pt {
  x: number;
  y: number;
}

/** Path data with M, L, Q, C and Z only, which is all letterOutlines emits. */
function flatten(d: string): Pt[][] {
  const out: Pt[][] = [];
  let current: Pt[] = [];
  let at: Pt = { x: 0, y: 0 };
  const curve = (length: number, point: (t: number) => Pt) => {
    const steps = Math.max(2, Math.min(64, Math.ceil(Math.sqrt(length / TOLERANCE_MM) * 0.6)));
    for (let i = 1; i <= steps; i++) current.push(point(i / steps));
  };
  const span = (...pts: Pt[]) =>
    pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - pts[i].x, p.y - pts[i].y), 0);

  for (const [, cmd, args] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
    if (cmd === "M") {
      if (current.length > 2) out.push(current);
      at = { x: n[0], y: n[1] };
      current = [at];
    } else if (cmd === "L") {
      at = { x: n[0], y: n[1] };
      current.push(at);
    } else if (cmd === "Q") {
      const a = at;
      const b = { x: n[0], y: n[1] };
      const c = { x: n[2], y: n[3] };
      curve(span(a, b, c), (t) => {
        const u = 1 - t;
        return {
          x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
          y: u * u * a.y + 2 * u * t * b.y + t * t * c.y,
        };
      });
      at = c;
    } else if (cmd === "C") {
      const a = at;
      const b = { x: n[0], y: n[1] };
      const c = { x: n[2], y: n[3] };
      const e = { x: n[4], y: n[5] };
      curve(span(a, b, c, e), (t) => {
        const u = 1 - t;
        return {
          x: u ** 3 * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t ** 3 * e.x,
          y: u ** 3 * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t ** 3 * e.y,
        };
      });
      at = e;
    }
  }
  if (current.length > 2) out.push(current);
  return out;
}

function toPathData(paths: Paths64): string {
  const n = (v: number) => String(v / SCALE);
  return paths
    .filter((p) => p.length > 2)
    .map((p) => p.map((pt, i) => `${i ? "L" : "M"}${n(pt.x)} ${n(pt.y)}`).join("") + "Z")
    .join(" ");
}

export interface CutLetters {
  /** One closed edge per piece, with counters kept as holes. */
  cutD: string;
  /** The same shape pulled in, scored on the backer to show where it glues. */
  guideD: string;
}

export function lettersToCut(d: string, guideInsetMm: number): CutLetters {
  const subject: Paths64 = flatten(d).map((c) =>
    c.map((p) => ({ x: Math.round(p.x * SCALE), y: Math.round(p.y * SCALE), z: 0 }))
  );
  if (subject.length === 0) return { cutD: "", guideD: "" };
  // Letters wind their counters the other way, so "non-zero" keeps the hole
  // in an "o" and still fuses two strokes that cross.
  const merged = simplifyPaths(union(subject, FillRule.NonZero), 4);
  const inset = inflatePaths(merged, -guideInsetMm * SCALE, JoinType.Round, EndType.Polygon);
  return { cutD: toPathData(merged), guideD: toPathData(simplifyPaths(inset, 10)) };
}
