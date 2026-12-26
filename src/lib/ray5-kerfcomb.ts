/**
 * A kerf comb: the only honest way to get the number the cut file needs.
 *
 * Kerf is the width of material the beam removes, and it is what makes a recess
 * cut on its own line come out too big for the thing meant to press into it.
 * Published figures for a 10 W diode span roughly 0.08 to 0.35 mm, which is a
 * range wide enough to be useless — it moves with the stock, the focus and how
 * clean the lens is. So it is measured rather than looked up.
 *
 * The comb is one bar divided by evenly spaced through-cuts. Cut it, push the
 * pieces back together against a straight edge, and measure across all of them.
 * Every cut took one kerf out of the original span. So did the bar's own two
 * ends: they are cut on the line too, and each loses half a kerf. So
 *
 *     kerf = (designed span - measured span) / (number of cuts + 1)
 *
 * Dividing the error by ten is the point of the method: a 0.1 mm reading error
 * on the caliper lands as about 0.01 mm of kerf, so an ordinary measurement is
 * good to a hundredth of a millimetre without an ordinary caliper being.
 */
import type { JobPlan } from "libopenlaser/cam";
import type { PathData } from "libopenlaser/geometry";
import type { MachineProfile, Project } from "libopenlaser/project";
import { strokeText, strokeTextWidth } from "./strokeFont";
import { ray5Profile } from "./ray5";
import { inspectGcode } from "./gcodeInspect";

function polyline(points: [number, number][], closed: boolean): PathData {
  const [first, ...rest] = points;
  return {
    start: { x: first[0], y: first[1] },
    segments: rest.map((p) => ({ type: "L" as const, to: { x: p[0], y: p[1] } })),
    closed,
  };
}

export interface KerfCombOptions {
  /** Designed length of the bar across all pieces, mm. */
  spanMm: number;
  /** Bar depth, mm. Enough to stay rigid and to hold against a straight edge. */
  barMm: number;
  /** Number of through-cuts. The bar falls into this many pieces plus one. */
  cuts: number;
  speed: number;
  power: number;
  passes: number;
}

export const DEFAULT_KERF_COMB: KerfCombOptions = {
  spanMm: 100,
  barMm: 15,
  cuts: 9,
  speed: 300,
  power: 100,
  passes: 2,
};

export interface KerfCombResult {
  plan: JobPlan;
  profile: MachineProfile;
  widthMm: number;
  heightMm: number;
  blocking: string[];
}

const LABEL_MM = 4;

/** How many kerfs the span loses: one at each cut, and half at either end. */
export function kerfsAcross(cuts: number): number {
  return cuts + 1;
}

/**
 * Kerf from a measurement of the cut comb.
 *
 * Returns null rather than a number when the measurement cannot be a kerf:
 * a span longer than the design means the pieces were not pushed together or
 * the wrong edge was measured, and a negative kerf would quietly make every
 * recess bigger instead of smaller.
 */
export function kerfFromComb(
  spanMm: number,
  measuredMm: number,
  cuts: number
): { kerfMm: number } | { error: string } {
  if (!(cuts > 0)) return { error: "The comb needs at least one cut." };
  if (!(measuredMm > 0)) return { error: "Enter the measured span across all the pieces." };
  if (measuredMm > spanMm + 0.001) {
    return {
      error:
        `${measuredMm} mm is longer than the ${spanMm} mm the comb was drawn at, so this ` +
        `cannot be a kerf. Push the pieces tight against a straight edge and measure ` +
        `across the outside of the end two.`,
    };
  }
  const kerfMm = (spanMm - measuredMm) / kerfsAcross(cuts);
  if (kerfMm > 1) {
    return {
      error:
        `That works out at ${kerfMm.toFixed(2)} mm a cut, which is far wider than any diode ` +
        `beam. Check the span was measured across all ${cuts + 1} pieces and not one of them.`,
    };
  }
  return { kerfMm: Math.round(kerfMm * 1000) / 1000 };
}

export async function buildKerfComb(options: KerfCombOptions): Promise<KerfCombResult> {
  const { spanMm, barMm, cuts, speed, power, passes } = options;

  const [{ compileJob }, P] = await Promise.all([
    import("libopenlaser/cam"),
    import("libopenlaser/project"),
  ]);
  const { addLayer, addObjects, createProject, defaultLayer, makeId } = P;
  const { translation } = await import("libopenlaser/geometry");

  const profile = await ray5Profile();

  const margin = 8;
  const widthMm = spanMm + margin * 2;
  const heightMm = barMm + margin * 2 + LABEL_MM + 3;
  const originX = margin;
  const originY = margin + LABEL_MM + 3;

  let doc: Project = createProject({ name: "Ray5 kerf comb" });
  const objects: Parameters<typeof addObjects>[1] = [];

  /* The divisions are cut before the outline. Freeing the bar first would let
   * the pieces shift under the head while the cuts that define them are still
   * being made, and a comb whose pieces moved measures nothing. */
  const divisionLayer = makeId();
  doc = addLayer(
    doc,
    defaultLayer({
      id: divisionLayer,
      name: "divisions",
      color: "#ff0000",
      mode: "line",
      speed,
      power,
      passes,
    })
  );

  const step = spanMm / (cuts + 1);
  for (let i = 1; i <= cuts; i += 1) {
    objects.push({
      id: makeId(),
      layerId: divisionLayer,
      name: `cut ${i}`,
      locked: false,
      visible: true,
      kind: "vector",
      paths: [
        polyline(
          [
            [0, 0],
            [0, barMm],
          ],
          false
        ),
      ],
      transform: translation(originX + i * step, originY),
    });
  }

  const outlineLayer = makeId();
  doc = addLayer(
    doc,
    defaultLayer({
      id: outlineLayer,
      name: "outline",
      color: "#ff0000",
      mode: "line",
      speed,
      power,
      passes,
    })
  );
  objects.push({
    id: makeId(),
    layerId: outlineLayer,
    name: "bar",
    locked: false,
    visible: true,
    kind: "vector",
    paths: [
      polyline(
        [
          [0, 0],
          [spanMm, 0],
          [spanMm, barMm],
          [0, barMm],
        ],
        true
      ),
    ],
    transform: translation(originX, originY),
  });

  /* The bar is scratched with what it was drawn at, because the whole method
   * depends on knowing the designed span months later when the offcut turns up
   * in a drawer with nothing written on it. */
  const labelLayer = makeId();
  doc = addLayer(
    doc,
    defaultLayer({
      id: labelLayer,
      name: "label",
      color: "#0000ff",
      mode: "line",
      speed: 1500,
      power: 25,
      passes: 1,
    })
  );
  const text = `KERF ${spanMm}MM ${cuts}CUTS`;
  const strokes = strokeText(text, LABEL_MM);
  if (strokes.length > 0) {
    objects.push({
      id: makeId(),
      layerId: labelLayer,
      name: text,
      locked: false,
      visible: true,
      kind: "vector",
      paths: strokes.map((s) => polyline(s.points, false)),
      transform: translation(
        originX + (spanMm - strokeTextWidth(text, LABEL_MM)) / 2,
        margin
      ),
    });
  }

  doc = addObjects(doc, objects);
  const plan = compileJob({ project: doc, profile, assets: new Map() });

  const fileCheck = inspectGcode(plan.gcode, {
    bedWidth: profile.bedWidth,
    bedHeight: profile.bedHeight,
    maxS: profile.maxS,
  });

  return {
    plan,
    profile,
    widthMm,
    heightMm,
    blocking: [
      ...plan.warnings.filter((w) => w.blocking).map((w) => w.message),
      ...fileCheck.findings.filter((f) => f.severity === "stop").map((f) => f.message),
    ],
  };
}
