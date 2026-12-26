import { collectCutShapes, type CutShape } from "./cutFileShapes";
import { LAYER_DISPLAY, RUN_ORDER, type CutLayerRole } from "./cutLayers";

/**
 * Writing a LightBurn project (.lbrn2) from a cut file.
 *
 * The SVG already carries the geometry and, in its colours, which operation
 * each shape belongs to. What it cannot carry is the thing that costs an
 * operator ten minutes every job: layers. Opening an SVG means assigning four
 * colours to four layers by hand, deciding which is fill and which is line,
 * and setting the order so the blank is not cut free before it is engraved.
 * Every one of those is already known here, and every one is a chance to get
 * it wrong at the bench.
 *
 * Two things about the format are worth knowing before reading the code.
 *
 * LightBurn's Y axis points UP from the bottom-left corner; SVG's points down
 * from the top-left. Every coordinate is therefore flipped through the blank's
 * height on the way out. This was established by rendering a real LightBurn
 * file's geometry both ways and comparing against the thumbnail LightBurn
 * itself had embedded in that file — the Y-up render matched. There is a
 * forum post from LightBurn's own CTO that says otherwise; the thumbnail is
 * the better evidence, but if a first export ever comes out upside down, this
 * is the line to doubt.
 *
 * And fill versus line is the `type` attribute on the layer — "Scan" fills,
 * "Cut" follows the outline — not a property of the shape. So the engrave
 * layer is Scan and everything else is Cut, which is exactly what the SVG's
 * colours already meant.
 */

/** Sampling step along a curved path, mm. */
const STEP_MM = 0.1;
/** How far a dropped vertex may sit from the line that replaces it, mm. */
const SIMPLIFY_MM = 0.02;

interface Pt {
  x: number;
  y: number;
}

/**
 * The layer each operation becomes.
 *
 * Priority is the running order, and it is the one setting here that is not
 * cosmetic: engrave and score must come before cut, because once the blank is
 * cut free it can shift and anything burned after that lands in the wrong
 * place. LightBurn honours priority regardless of the order shapes appear in
 * the file, so the ordering survives editing.
 *
 * Speed and power are deliberately absent. They belong to a machine and a
 * piece of stock, not to a drawing, and a file that arrived carrying somebody
 * else's numbers would look authoritative while being wrong for the laser it
 * was opened on. LightBurn fills in its own defaults and the operator sets
 * theirs.
 */
const LAYER_PLAN: Record<CutLayerRole, { index: number; kind: "Cut" | "Scan"; label: string }> = {
  engrave: { index: 0, kind: "Scan", label: "Engrave (fill)" },
  score: { index: 1, kind: "Cut", label: "Score (shallow line)" },
  cut: { index: 2, kind: "Cut", label: "Cut through" },
  applique: { index: 3, kind: "Cut", label: "Applique - separate 1/8in stock" },
};

const n = (v: number) => (Math.round(v * 1e4) / 1e4).toString();
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Ramer-Douglas-Peucker. Sampling a curve finely then dropping the vertices
 *  that sit on a straight run keeps the shape and loses most of the file. */
function simplify(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 3) return pts;
  const keep = new Array<boolean>(pts.length).fill(false);
  keep[0] = keep[pts.length - 1] = true;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    if (b - a < 2) continue;
    const p = pts[a];
    const q = pts[b];
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const len = Math.hypot(dx, dy) || 1;
    let worst = -1;
    let worstAt = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((pts[i].x - p.x) * dy - (pts[i].y - p.y) * dx) / len;
      if (d > worst) {
        worst = d;
        worstAt = i;
      }
    }
    if (worst > tol && worstAt > 0) {
      keep[worstAt] = true;
      stack.push([a, worstAt], [worstAt, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

/**
 * A shape's contours, each as a path of its own.
 *
 * Every letter's counter and every letter after the first starts with a move,
 * and a path split anywhere else welds two of them together. Only the moves
 * are read here; the curves in between are left as they were written. A
 * relative move is counted from where the contour before it ended, which the
 * browser is asked for rather than worked out.
 */
function contoursOf(el: SVGGeometryElement): { geo: SVGGeometryElement; closed: boolean }[] {
  if (el.tagName.toLowerCase() !== "path") return [{ geo: el, closed: false }];
  const chunks = (el.getAttribute("d") ?? "").match(/[Mm][^Mm]*/g) ?? [];
  const out: { geo: SVGGeometryElement; closed: boolean }[] = [];
  let at = { x: 0, y: 0 };
  for (const chunk of chunks) {
    const head = /^[Mm][\s,]*(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)[\s,]*(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/i.exec(chunk);
    if (!head) continue;
    const relative = chunk[0] === "m";
    const start = {
      x: Number(head[1]) + (relative ? at.x : 0),
      y: Number(head[2]) + (relative ? at.y : 0),
    };
    // Numbers after a relative move are relative lines, so they say so.
    const rest = chunk.slice(head[0].length).replace(/^[\s,]*(?=[-.\d])/, relative ? " l" : " L");
    const closed = /z\s*$/i.test(chunk);
    const geo = document.createElementNS("http://www.w3.org/2000/svg", "path");
    geo.setAttribute("d", `M${start.x} ${start.y}${rest}`);
    out.push({ geo, closed });
    at = closed ? start : geo.getPointAtLength(geo.getTotalLength());
  }
  return out;
}

/**
 * A shape's outline as polylines, in the blank's millimetres.
 *
 * Walked with the browser's own getPointAtLength rather than by parsing the
 * curves. Path data from an outlined font runs to thousands of curve segments
 * in every command form there is, and a hand-written parser that is subtly
 * wrong produces a file that looks fine and cuts wrong. This asks the engine
 * that already renders it.
 */
function sampleToPolylines(
  el: SVGGraphicsElement,
  toMm: DOMMatrix,
  filled: boolean
): { pts: Pt[]; closed: boolean }[] {
  const shape = el as SVGGeometryElement;
  if (typeof shape.getTotalLength !== "function") return [];
  // Steps are taken along the shape's own units, which a symbol's group scales.
  const scale = Math.hypot(toMm.a, toMm.b) || 1;
  const out: { pts: Pt[]; closed: boolean }[] = [];
  for (const { geo, closed } of contoursOf(shape)) {
    const total = geo.getTotalLength();
    if (!(total > 0)) continue;
    const steps = Math.max(2, Math.ceil((total * scale) / STEP_MM));
    const run: Pt[] = [];
    for (let i = 0; i <= steps; i++) {
      const raw = geo.getPointAtLength((total * i) / steps);
      const p = new DOMPoint(raw.x, raw.y).matrixTransform(toMm);
      run.push({ x: p.x, y: p.y });
    }
    const pts = simplifyRun(run, SIMPLIFY_MM);
    const first = pts[0];
    const last = pts[pts.length - 1];
    const meets = Math.hypot(first.x - last.x, first.y - last.y) < SIMPLIFY_MM * 2;
    // An open contour cannot be shaded in, so a filled one is always closed.
    out.push({ pts: meets ? pts.slice(0, -1) : pts, closed: closed || meets || filled });
  }
  return out;
}

/**
 * Simplify a sampled run, closed or not.
 *
 * A closed outline is sampled back to where it started, so its two ends are
 * the same point. Douglas–Peucker measures every vertex against the chord
 * between the ends, which there is zero long: every vertex scored 0, all were
 * dropped, and closed shapes (a cut outline, a solid glyph) vanished from the
 * file without a word. Splitting at the vertex farthest from the start gives
 * both halves a real chord.
 */
function simplifyRun(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 4) return pts;
  const s = pts[0];
  const e = pts[pts.length - 1];
  if (Math.hypot(s.x - e.x, s.y - e.y) > STEP_MM) return simplify(pts, tol);
  let far = 0;
  let best = -1;
  pts.forEach((p, i) => {
    const d = Math.hypot(p.x - s.x, p.y - s.y);
    if (d > best) {
      best = d;
      far = i;
    }
  });
  if (far <= 0 || far >= pts.length - 1) return pts;
  const a = simplify(pts.slice(0, far + 1), tol);
  const b = simplify(pts.slice(far), tol);
  return [...a, ...b.slice(1)];
}

/** True when a matrix only moves and uniformly scales — no rotation or skew. */
function isAxisAligned(m: DOMMatrix): boolean {
  return Math.abs(m.b) < 1e-9 && Math.abs(m.c) < 1e-9 && m.a > 0 && m.d > 0;
}

function vertList(pts: Pt[]): string {
  /* "c0x1c1x1" with no matching y is LightBurn's marker for a corner with no
   * bezier handles. The 1 is a flag, not a coordinate. */
  return pts.map((p) => `V${n(p.x)} ${n(p.y)}c0x1c1x1`).join("");
}

function primList(count: number, closed: boolean): string {
  const parts: string[] = [];
  for (let i = 0; i < count - 1; i++) parts.push(`L${i} ${i + 1}`);
  if (closed && count > 2) parts.push(`L${count - 1} 0`);
  return parts.join("");
}

export interface LayerRun {
  /** mm/min, as LightBurn shows it. Stored in the file as mm/s. */
  speedMmMin: number;
  /** Percent. */
  power: number;
  passes?: number;
}

/** A photo to burn in Image mode, placed in SVG millimetres (top-left origin). */
export interface LightburnImage {
  pngDataUrl: string;
  xMm: number;
  yMm: number;
  wMm: number;
  hMm: number;
  pxW: number;
  pxH: number;
  run: LayerRun;
  /** mm between scan lines. */
  intervalMm?: number;
}

export interface LightburnOptions {
  /** Blank height, mm. Needed to flip SVG's Y-down into LightBurn's Y-up. */
  heightMm: number;
  reference: string;
  /**
   * Optional starting speed and power per layer. Absent means the layer leaves
   * them blank for the operator, which is what the admin export does: those
   * numbers belong to a machine. The bench-test export fills them in on
   * purpose, as starting points for one known machine.
   */
  settings?: Partial<Record<CutLayerRole, LayerRun>>;
  /** Photos engraved in Image mode, Jarvis dither. */
  images?: LightburnImage[];
}

const IMAGE_INDEX = 4;

function runXml(run: LayerRun | undefined): string {
  if (!run) return "";
  return (
    `    <maxPower Value="${n(run.power)}"/>\n` +
    `    <maxPower2 Value="${n(run.power)}"/>\n` +
    `    <minPower Value="0"/>\n` +
    `    <speed Value="${n(run.speedMmMin / 60)}"/>\n`
  );
}

/**
 * Builds the .lbrn2 text. Browser-only: it mounts the drawing to let the
 * engine resolve transforms and curves.
 */
export function svgToLightburn(svgText: string, opts: LightburnOptions): string {
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
  if (doc.querySelector("parsererror")) throw new Error("The cut file could not be read.");
  const root = doc.documentElement as unknown as SVGSVGElement;

  /* Mounted off-screen because getCTM and getPointAtLength answer for laid-out
   * elements only. Removed again in the finally below, whatever happens. */
  const host = document.createElement("div");
  host.setAttribute("style", "position:absolute;left:-10000px;top:0;width:0;height:0;overflow:hidden");
  const mounted = document.importNode(root, true) as SVGSVGElement;
  host.appendChild(mounted);
  document.body.appendChild(host);

  const shapes: string[] = [];
  const used = new Set<CutLayerRole>();

  try {
    const found: CutShape[] = collectCutShapes(mounted, document);
    const rootCtm = mounted.getScreenCTM();

    for (const s of found) {
      const el = s.source as SVGGraphicsElement;
      if (typeof el.getScreenCTM !== "function") continue;
      const own = el.getScreenCTM();
      if (!own || !rootCtm) continue;
      /* Into the SVG's own user units, which this file defines as millimetres. */
      const toMm = rootCtm.inverse().multiply(own);

      const plan = LAYER_PLAN[s.role];
      const flip = (y: number) => opts.heightMm - y;
      const tag = el.tagName.toLowerCase();
      let emitted = false;

      if (isAxisAligned(toMm)) {
        if (tag === "rect") {
          const x = Number(el.getAttribute("x") ?? 0);
          const y = Number(el.getAttribute("y") ?? 0);
          const w = Number(el.getAttribute("width") ?? 0) * toMm.a;
          const h = Number(el.getAttribute("height") ?? 0) * toMm.d;
          const rx = Number(el.getAttribute("rx") ?? 0) * toMm.a;
          if (w > 0 && h > 0) {
            const c = new DOMPoint(
              x + Number(el.getAttribute("width") ?? 0) / 2,
              y + Number(el.getAttribute("height") ?? 0) / 2
            ).matrixTransform(toMm);
            shapes.push(
              `  <Shape Type="Rect" CutIndex="${plan.index}" W="${n(w)}" H="${n(h)}" Cr="${n(rx)}">\n` +
                `    <XForm>1 0 0 1 ${n(c.x)} ${n(flip(c.y))}</XForm>\n  </Shape>`
            );
            emitted = true;
          }
        } else if (tag === "circle" || tag === "ellipse") {
          const rxA = Number(el.getAttribute(tag === "circle" ? "r" : "rx") ?? 0);
          const ryA = Number(el.getAttribute(tag === "circle" ? "r" : "ry") ?? 0);
          const cx = Number(el.getAttribute("cx") ?? 0);
          const cy = Number(el.getAttribute("cy") ?? 0);
          if (rxA > 0 && ryA > 0) {
            const c = new DOMPoint(cx, cy).matrixTransform(toMm);
            shapes.push(
              `  <Shape Type="Ellipse" CutIndex="${plan.index}" Rx="${n(rxA * toMm.a)}" Ry="${n(ryA * toMm.d)}">\n` +
                `    <XForm>1 0 0 1 ${n(c.x)} ${n(flip(c.y))}</XForm>\n  </Shape>`
            );
            emitted = true;
          }
        }
      }

      if (!emitted) {
        for (const { pts: line, closed } of sampleToPolylines(el, toMm, s.filled)) {
          const pts = line.map((p) => ({ x: p.x, y: flip(p.y) }));
          if (pts.length < 2) continue;
          shapes.push(
            `  <Shape Type="Path" CutIndex="${plan.index}">\n` +
              `    <XForm>1 0 0 1 0 0</XForm>\n` +
              `    <VertList>${vertList(pts)}</VertList>\n` +
              `    <PrimList>${primList(pts.length, closed)}</PrimList>\n  </Shape>`
          );
          emitted = true;
        }
      }
      if (emitted) used.add(s.role);
    }
  } finally {
    host.remove();
  }

  const layers = RUN_ORDER.filter((r) => used.has(r)).map((role, order) => {
    const plan = LAYER_PLAN[role];
    const scan =
      plan.kind === "Scan"
        ? `    <interval Value="0.1"/>\n    <angle Value="0"/>\n    <scanOpt Value="mergeAll"/>\n    <bidir Value="1"/>\n`
        : "";
    return (
      `  <CutSetting type="${plan.kind}">\n` +
      `    <index Value="${plan.index}"/>\n` +
      `    <name Value="${esc(plan.label)}"/>\n` +
      `    <priority Value="${order + (opts.images?.length ? 1 : 0)}"/>\n` +
      `    <numPasses Value="${opts.settings?.[role]?.passes ?? 1}"/>\n` +
      `    <doOutput Value="1"/>\n` +
      runXml(opts.settings?.[role]) +
      scan +
      `  </CutSetting>`
    );
  });

  /* Photos: an Image layer, run first so the board has not moved. Bitmap W/H
   * are pixels and the XForm scales them to millimetres around the centre. */
  for (const [i, img] of (opts.images ?? []).entries()) {
    if (i === 0) {
      layers.unshift(
        `  <CutSetting_Img type="Image">\n` +
          `    <index Value="${IMAGE_INDEX}"/>\n` +
          `    <name Value="Photo (image, Jarvis)"/>\n` +
          `    <priority Value="0"/>\n` +
          `    <numPasses Value="${img.run.passes ?? 1}"/>\n` +
          `    <doOutput Value="1"/>\n` +
          runXml(img.run) +
          `    <interval Value="${n(img.intervalMm ?? 0.1)}"/>\n` +
          `    <ditherMode Value="jarvis"/>\n` +
          `    <bidir Value="1"/>\n` +
          `  </CutSetting_Img>`
      );
    }
    const sx = img.wMm / img.pxW;
    const sy = img.hMm / img.pxH;
    const cx = img.xMm + img.wMm / 2;
    const cy = opts.heightMm - (img.yMm + img.hMm / 2);
    const data = img.pngDataUrl.split(",")[1] ?? "";
    shapes.push(
      `  <Shape Type="Bitmap" CutIndex="${IMAGE_INDEX}" W="${img.pxW}" H="${img.pxH}" Gamma="1" Contrast="0" ` +
        `Brightness="0" EnhanceAmount="0" EnhanceRadius="0" EnhanceDenoise="0" File="" SourceHash="0" Data="${data}">\n` +
        `    <XForm>${n(sx)} 0 0 ${n(sy)} ${n(cx)} ${n(cy)}</XForm>\n  </Shape>`
    );
  }

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    (opts.settings
      ? `<!-- ${esc(opts.reference)} - layers, order and STARTING speed/power are set.\n` +
        `     Starting points only: run a test grid on your stock first. -->\n`
      : `<!-- ${esc(opts.reference)} - layers and order are set; speed and power are not.\n` +
        `     They belong to your machine and your stock, so set them before running. -->\n`) +
    `<LightBurnProject AppVersion="1.4.03" FormatVersion="1" MaterialHeight="0" MirrorX="False" MirrorY="False">\n` +
    layers.join("\n") +
    "\n" +
    shapes.join("\n") +
    `\n</LightBurnProject>\n`
  );
}

/** Layer names as they will appear, for telling the operator what they get. */
export function lightburnLayerSummary(): string {
  return RUN_ORDER.map((r) => `${LAYER_DISPLAY[r].badge} ${LAYER_PLAN[r].label}`).join(" · ");
}
