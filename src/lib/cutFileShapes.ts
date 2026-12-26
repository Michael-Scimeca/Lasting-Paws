import { CUT_LAYERS, type CutLayerRole } from "./cutLayers";

/**
 * Reading shapes out of a cut file without losing what the file said about them.
 *
 * A drawing is not a flat list of shapes. buildCutFileSvg emits every symbol as
 *
 *     <g fill="#000000" transform="translate(96.5 131.2) scale(0.2188)">
 *       <path d="M32 28.5c-6.8 0 …" />
 *     </g>
 *
 * and both facts on that <g> belong to the path inside it. Pulling the path out
 * with querySelectorAll and appending it somewhere else drops both:
 *
 *   - Paint. The path carries no fill of its own, so anything that asks the
 *     path what colour it is gets "" and decides it is on no layer at all.
 *     The symbol then silently vanishes from a view that is supposed to be
 *     showing the operator every mark the laser will make.
 *   - Transform. The symbol's geometry is drawn on a 64-unit grid and scaled
 *     down to millimetres by the <g>. Taken raw it is 64mm across and sitting
 *     at the origin, which is both the wrong size and the wrong corner.
 *
 * The build sheet's measuring code already hit the transform half of this and
 * works around it locally. This module is that fix made reusable, so the proof
 * drawings and the measurements agree about what is in the file instead of
 * each discovering the file's shape separately.
 */

/**
 * What the file says it could not include: a photo burned by hand, a letter no
 * font has. Written into the header by buildCutFileSvg so it travels with the
 * file, and read back here so the bench sees it without opening the SVG.
 */
export function cutFileNotes(svgText: string): string[] {
  const header = /<!--([\s\S]*?)-->/.exec(svgText)?.[1] ?? "";
  return [...header.matchAll(/NOT IN THIS FILE: (.+)/g)].map((m) => m[1].trim());
}

/** What each operation in a cut file is, in the words the bench uses. */
export const CUT_OP_LABEL: Record<string, string> = {
  clay: "Clay paw recess",
  vial: "Fur vial pocket",
  photo: "Photo window",
  collar: "Collar slot",
  symbol: "Symbol",
  name: "Name",
  "name-guide": "Glue guide for the name",
  sub: "Dates and quote",
  "sub-guide": "Glue guide for the dates",
  outline: "Board outline",
};

const SHAPE_TAGS = new Set(["path", "circle", "rect", "line", "polyline", "polygon", "ellipse"]);
const CONTAINER_TAGS = new Set(["g", "svg", "a"]);

const ROLE_OF: Record<string, CutLayerRole> = Object.fromEntries(
  (Object.keys(CUT_LAYERS) as CutLayerRole[]).map((r) => [CUT_LAYERS[r].toLowerCase(), r])
);

/**
 * One operation, measured off the cut file in the blank's millimetres.
 *
 * Lives here rather than in the build sheet because two things now need it:
 * the table that lists the operations and the drawing that labels them. One
 * definition, one set of numbers — a drawing captioned with sizes it measured
 * for itself would be free to disagree with the table beside it.
 */
export interface CutOp {
  label: string;
  layer: CutLayerRole;
  /** Millimetres from the top-left of the blank, which is the laser's origin. */
  xMm: number;
  yMm: number;
  wMm: number;
  hMm: number;
  round: boolean;
  /** The edge of the blank itself, which has to be cut after everything on it. */
  outline?: boolean;
  /** True when the operation falls outside the blank — it cannot be cut. */
  offBoard?: boolean;
}

export interface CutShape {
  /**
   * What to insert into the drawing: either the shape itself, or the outermost
   * of a chain of <g>s reproducing the transforms its ancestors applied to it.
   */
  node: SVGElement;
  /** The shape inside `node`. Style this; insert `node`. */
  shape: SVGElement;
  role: CutLayerRole;
  /** The layer's colour was the shape's fill. False means it was the stroke. */
  filled: boolean;
  /**
   * The element this was read from, still in its own document.
   *
   * The clone above is for drawing; this is for measuring. getCTM and
   * getPointAtLength only answer for an element that is laid out, and only the
   * source is — so anything that needs the browser's own geometry maths asks
   * this one. Mount the source document before relying on it.
   */
  source: Element;
}

function paintOf(el: Element, attr: "fill" | "stroke"): string | null {
  const v = (el.getAttribute(attr) ?? "").trim().toLowerCase();
  return v ? v : null;
}

/** Rebuilds the ancestor transform chain around a freshly imported shape. */
function wrap(shape: SVGElement, transforms: string[], doc: Document): SVGElement {
  if (transforms.length === 0) return shape;
  const NS = "http://www.w3.org/2000/svg";
  let outer: SVGElement | null = null;
  let inner: SVGElement | null = null;
  for (const t of transforms) {
    const g = doc.createElementNS(NS, "g") as SVGElement;
    g.setAttribute("transform", t);
    if (inner) inner.appendChild(g);
    else outer = g;
    inner = g;
  }
  inner!.appendChild(shape);
  return outer!;
}

/**
 * Every drawable shape in a cut file, each with the layer it really belongs to
 * and the transforms that really apply to it.
 *
 * Paint inherits the way SVG inherits it: a shape with no fill of its own takes
 * its nearest ancestor's. Transforms accumulate outermost-first. A shape's OWN
 * transform is deliberately left where it is, on the shape, because the
 * imported node still carries that attribute — re-applying it here would scale
 * everything twice.
 */
export function collectCutShapes(root: Element, doc: Document = document): CutShape[] {
  const out: CutShape[] = [];

  const visit = (
    node: Element,
    inheritedFill: string | null,
    inheritedStroke: string | null,
    transforms: string[]
  ) => {
    for (const child of Array.from(node.children)) {
      const tag = child.tagName.toLowerCase();
      const fill = paintOf(child, "fill") ?? inheritedFill;
      const stroke = paintOf(child, "stroke") ?? inheritedStroke;

      if (SHAPE_TAGS.has(tag)) {
        /* Stroke wins when a shape carries both, matching how the rest of the
         * admin reads these files: an outline drawn in the cut colour is a cut
         * even when it also happens to be filled. */
        const effective =
          stroke && stroke !== "none" ? stroke : fill && fill !== "none" ? fill : "";
        const role = ROLE_OF[effective];
        if (!role) continue;
        const shape = doc.importNode(child, true) as SVGElement;
        /* The shape may have been relying on an ancestor for its colour. It is
         * about to lose that ancestor, so the resolved value is written on. */
        if (stroke && stroke !== "none") shape.setAttribute("stroke", stroke);
        if (fill) shape.setAttribute("fill", fill);
        out.push({
          node: wrap(shape, transforms, doc),
          shape,
          role,
          filled: !(stroke && stroke !== "none") && fill === effective,
          source: child,
        });
        continue;
      }

      if (CONTAINER_TAGS.has(tag)) {
        const t = child.getAttribute("transform");
        visit(child, fill, stroke, t ? [...transforms, t] : transforms);
      }
    }
  };

  const rootTransform = root.getAttribute("transform");
  visit(
    root,
    paintOf(root, "fill"),
    paintOf(root, "stroke"),
    rootTransform ? [rootTransform] : []
  );
  return out;
}

/** A second copy of a shape — for drawing a recess as a void, a shade and a line. */
export function cloneCutShape(s: CutShape): { node: SVGElement; shape: SVGElement } {
  const node = s.node.cloneNode(true) as SVGElement;
  const shape = (node === s.node || s.node === s.shape
    ? node
    : (node.querySelector(s.shape.tagName) as SVGElement | null) ?? node) as SVGElement;
  return { node, shape };
}
