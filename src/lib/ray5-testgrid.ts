/**
 * A speed/power test grid, compiled for the Ray5.
 *
 * The published material tables give this machine class 80 engrave presets and not one of
 * them is for slate or for photo engraving — every image-mode preset in the library belongs
 * to another brand of laser. The settings that matter here therefore have to be found, and
 * the way you find them is to burn one tile per speed/power pair on the actual material and
 * look at it.
 *
 * Each tile is a filled square on its own layer, so CAM gives it its own feed and S value.
 * Rows and columns are labelled in single-stroke text burned at a safe, legible setting, so
 * the finished tile is self-describing months later when nobody remembers what it was for.
 */
import type { JobPlan } from "libopenlaser/cam";
import type { PathData } from "libopenlaser/geometry";
import type { MachineProfile, Project } from "libopenlaser/project";
import { strokeText, strokeTextWidth } from "./strokeFont";
import { ray5Profile } from "./ray5";
import { inspectGcode } from "./gcodeInspect";

/** A closed polygon as CAM wants it: a start point and straight segments back round. */
function polygon(points: [number, number][], closed = true): PathData {
  const [first, ...rest] = points;
  return {
    start: { x: first[0], y: first[1] },
    segments: rest.map((p) => ({ type: "L" as const, to: { x: p[0], y: p[1] } })),
    closed,
  };
}

export interface TestGridOptions {
  /** mm/min, one column each. */
  speeds: number[];
  /** Percent, one row each. */
  powers: number[];
  /** Side of each burned square, mm. */
  tileMm: number;
  /** Space between tiles, mm — also where the labels sit. */
  gapMm: number;
  /** 'fill' sweeps a solid square; 'line' burns its outline only, for cut testing. */
  mode: "fill" | "line";
  /** Line interval for fill mode, mm. Smaller is darker and much slower. */
  intervalMm: number;
  passes: number;
}

export const DEFAULT_TEST_GRID: TestGridOptions = {
  // A spread wide enough to bracket wood engraving on a 10W diode without guessing narrowly.
  speeds: [1000, 2000, 3000, 4000, 6000],
  powers: [20, 40, 60, 80, 100],
  tileMm: 12,
  gapMm: 7,
  mode: "fill",
  intervalMm: 0.12,
  passes: 1,
};

export interface TestGridResult {
  plan: JobPlan;
  profile: MachineProfile;
  /** Overall size of the burned area, for checking it fits the scrap. */
  widthMm: number;
  heightMm: number;
  cells: { speed: number; power: number }[];
  blocking: string[];
}

/** Labels burn at a conservative setting so they stay readable whatever the tiles do. */
const LABEL_SPEED = 2500;
const LABEL_POWER = 45;
const LABEL_SIZE_MM = 3.2;

export async function buildTestGrid(options: TestGridOptions): Promise<TestGridResult> {
  const { speeds, powers, tileMm, gapMm, mode, intervalMm, passes } = options;

  const [{ compileJob }, P] = await Promise.all([
    import("libopenlaser/cam"),
    import("libopenlaser/project"),
  ]);
  const { addLayer, addObjects, createProject, defaultLayer, makeId } = P;
  const { translation } = await import("libopenlaser/geometry");

  const profile = await ray5Profile();

  // Leave a margin on the left and bottom for the axis labels.
  const marginX = 16;
  const marginY = 10;
  const stepX = tileMm + gapMm;
  const stepY = tileMm + gapMm;
  const widthMm = marginX + speeds.length * stepX;
  const heightMm = marginY + powers.length * stepY + 8;

  let doc: Project = createProject({ name: "Ray5 test grid" });

  // One layer per cell: that is what gives each tile its own speed and power.
  const cells: { speed: number; power: number }[] = [];
  const objects: Parameters<typeof addObjects>[1] = [];

  powers.forEach((power, row) => {
    speeds.forEach((speed, col) => {
      const layerId = makeId();
      doc = addLayer(
        doc,
        defaultLayer({
          id: layerId,
          name: `S${speed} P${power}`,
          color: "#000000",
          mode,
          speed,
          power,
          passes,
          ...(mode === "fill"
            ? {
                fill: {
                  interval: intervalMm,
                  angle: 0,
                  bidirectional: true,
                  overscan: 2.5,
                  crossHatch: false,
                },
              }
            : {}),
        })
      );
      const x = marginX + col * stepX;
      const y = marginY + row * stepY;
      objects.push({
        id: makeId(),
        layerId,
        name: `S${speed} P${power}`,
        locked: false,
        visible: true,
        kind: "vector",
        paths: [
          polygon([
            [0, 0],
            [tileMm, 0],
            [tileMm, tileMm],
            [0, tileMm],
          ]),
        ],
        transform: translation(x, y),
      });
      cells.push({ speed, power });
    });
  });

  // One shared layer for every label.
  const labelLayerId = makeId();
  doc = addLayer(
    doc,
    defaultLayer({
      id: labelLayerId,
      name: "labels",
      color: "#0000ff",
      mode: "line",
      speed: LABEL_SPEED,
      power: LABEL_POWER,
      passes: 1,
    })
  );

  const label = (text: string, x: number, y: number) => {
    const strokes = strokeText(text, LABEL_SIZE_MM);
    if (strokes.length === 0) return;
    objects.push({
      id: makeId(),
      layerId: labelLayerId,
      name: text,
      locked: false,
      visible: true,
      kind: "vector",
      // Open polylines: a label is scratched, not outlined and filled.
      paths: strokes.map((s) => polygon(s.points, false)),
      transform: translation(x, y),
    });
  };

  // Power down the left edge, speed along the bottom.
  powers.forEach((power, row) => {
    const text = `${power}%`;
    label(text, marginX - strokeTextWidth(text, LABEL_SIZE_MM) - 3, marginY + row * stepY + tileMm / 2 - LABEL_SIZE_MM / 2);
  });
  speeds.forEach((speed, col) => {
    const text = `${speed}`;
    label(text, marginX + col * stepX + tileMm / 2 - strokeTextWidth(text, LABEL_SIZE_MM) / 2, marginY - LABEL_SIZE_MM - 2.5);
  });
  label(`${mode === "fill" ? `DPI ${Math.round(25.4 / intervalMm)}` : "LINE"}  MM/MIN`, marginX, marginY + powers.length * stepY + 2);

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
    cells,
    blocking: [
      ...plan.warnings.filter((w) => w.blocking).map((w) => w.message),
      ...fileCheck.findings.filter((f) => f.severity === "stop").map((f) => f.message),
    ],
  };
}
