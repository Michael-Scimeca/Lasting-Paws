/**
 * A raised symbol as a separate piece of wood: the shape to cut it out, and
 * where to glue it.
 *
 * Browser-only. The symbol arrives as the cut file's own <g> (board
 * millimetres), whatever it was drawn from: one of the built-in glyphs or a
 * breed/clipart SVG. It is rendered to a fine bitmap, and the cut line is
 * traced from what is actually drawn rather than from the art's square
 * canvas:
 *
 *  - the ink is grown by a small margin, so lines at the edge of the art are
 *    not cut through and small gaps in line art close up;
 *  - everything the outside cannot reach is filled in, so the piece is solid
 *    (a line-art dog becomes a dog-shaped piece with its lines engraved on it,
 *    not a pile of loose line fragments);
 *  - the outline of that is the cut;
 *  - the same outline pulled in a little is the glue guide scored on the
 *    backer, hidden under the piece once it is glued.
 */

/** Bitmap resolution: 20 px/mm is 0.05 mm, far finer than the kerf. */
const PX_PER_MM = 20;
/** How far the cut stands off the ink. */
export const CUT_MARGIN_MM = 0.5;
/** How far the glue guide sits inside the cut, so it is hidden by the piece. */
export const GUIDE_INSET_MM = 1;

export interface SymbolPiece {
  /** Bounding box of the cut outline, board millimetres from top-left. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Cut outline, board millimetres. */
  cutD: string;
  /** Glue guide, board millimetres. */
  guideD: string;
  /** Number of separate pieces (a paw glyph is five: pad and four toes). */
  islands: number;
  /**
   * The art is (nearly) all ink, like a silhouette. Engraving it would just
   * burn the whole piece dark, so it is cut only.
   */
  solid: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not draw the symbol"));
    img.src = src;
  });
}

/** Where the group sits on the board, in mm, read from the laid-out drawing. */
function groupBox(group: string, boardW: number, boardH: number) {
  const S = 4;
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-9999px;top:0;visibility:hidden";
  host.innerHTML =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${boardW * S}" height="${boardH * S}" ` +
    `viewBox="0 0 ${boardW} ${boardH}">${group}</svg>`;
  document.body.appendChild(host);
  try {
    const svg = host.querySelector("svg")!;
    const o = svg.getBoundingClientRect();
    const r = (svg.firstElementChild as Element).getBoundingClientRect();
    return { x: (r.left - o.left) / S, y: (r.top - o.top) / S, w: r.width / S, h: r.height / S };
  } finally {
    host.remove();
  }
}

/** Two-pass chamfer distance (in px) from every pixel to the nearest `src` pixel. */
function distanceTo(src: Uint8Array, w: number, h: number): Float32Array {
  const INF = 1e9;
  const d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = src[i] ? 0 : INF;
  const A = 1;
  const B = Math.SQRT2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + A);
      if (y > 0) {
        v = Math.min(v, d[i - w] + A);
        if (x > 0) v = Math.min(v, d[i - w - 1] + B);
        if (x < w - 1) v = Math.min(v, d[i - w + 1] + B);
      }
      d[i] = v;
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      let v = d[i];
      if (x < w - 1) v = Math.min(v, d[i + 1] + A);
      if (y < h - 1) {
        v = Math.min(v, d[i + w] + A);
        if (x < w - 1) v = Math.min(v, d[i + w + 1] + B);
        if (x > 0) v = Math.min(v, d[i + w - 1] + B);
      }
      d[i] = v;
    }
  }
  return d;
}

/** Douglas–Peucker on an open polyline. */
function simplify(pts: [number, number][], tol: number): [number, number][] {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let worst = -1;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const dist = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / len;
      if (dist > worst) {
        worst = dist;
        at = i;
      }
    }
    if (worst > tol && at > 0) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

/**
 * Closed outlines of the `inside` pixels, as pixel-corner polygons.
 * Each boundary edge is directed with the inside on its right, then chained.
 */
function trace(inside: Uint8Array, w: number, h: number): [number, number][][] {
  const at = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && inside[y * w + x] === 1;
  const key = (x: number, y: number) => y * (w + 1) + x;
  const out = new Map<number, number[]>(); // start vertex -> end vertices
  let count = 0;
  const add = (x1: number, y1: number, x2: number, y2: number) => {
    const k = key(x1, y1);
    const list = out.get(k);
    const end = key(x2, y2);
    if (list) list.push(end);
    else out.set(k, [end]);
    count++;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!at(x, y)) continue;
      if (!at(x, y - 1)) add(x, y, x + 1, y);
      if (!at(x + 1, y)) add(x + 1, y, x + 1, y + 1);
      if (!at(x, y + 1)) add(x + 1, y + 1, x, y + 1);
      if (!at(x - 1, y)) add(x, y + 1, x, y);
    }
  }
  const loops: [number, number][][] = [];
  const xy = (k: number): [number, number] => [k % (w + 1), Math.floor(k / (w + 1))];
  while (count > 0) {
    let start = -1;
    for (const [k, l] of out) {
      if (l.length) {
        start = k;
        break;
      }
    }
    if (start < 0) break;
    const loop: [number, number][] = [xy(start)];
    let cur = start;
    for (let guard = 0; guard < 4 * w * h; guard++) {
      const l = out.get(cur);
      if (!l || !l.length) break;
      const next = l.pop()!;
      count--;
      cur = next;
      if (cur === start) break;
      loop.push(xy(cur));
    }
    if (loop.length >= 4) loops.push(loop);
  }
  return loops;
}

function toPathD(loops: [number, number][][], ox: number, oy: number): string {
  return loops
    .map((loop) => {
      // A closed ring starts and ends on the same point, which gives the
      // simplifier a zero-length chord to measure from. Split it at the point
      // farthest from the start and simplify the two halves.
      const [sx, sy] = loop[0];
      let far = 0;
      let best = -1;
      loop.forEach(([x, y], i) => {
        const d = (x - sx) ** 2 + (y - sy) ** 2;
        if (d > best) {
          best = d;
          far = i;
        }
      });
      const a = simplify(loop.slice(0, far + 1), 0.7);
      const b = simplify([...loop.slice(far), loop[0]], 0.7);
      const ring = [...a, ...b.slice(1, -1)];
      if (ring.length < 3) return "";
      const p = ring.map(([x, y]) => `${(ox + x / PX_PER_MM).toFixed(3)} ${(oy + y / PX_PER_MM).toFixed(3)}`);
      return `M${p[0]} L${p.slice(1).join(" L")} Z`;
    })
    .filter(Boolean)
    .join(" ");
}

/** Loops that bound a piece, not a hole in one: they wind the same way as the largest. */
function countOuter(loops: [number, number][][]): number {
  const areas = loops.map((l) => {
    let a = 0;
    for (let i = 0; i < l.length; i++) {
      const [x1, y1] = l[i];
      const [x2, y2] = l[(i + 1) % l.length];
      a += x1 * y2 - x2 * y1;
    }
    return a;
  });
  let big = 0;
  areas.forEach((a) => {
    if (Math.abs(a) > Math.abs(big)) big = a;
  });
  return areas.filter((a) => Math.sign(a) === Math.sign(big)).length;
}

export interface TraceOptions {
  /** How far the cut stands off the ink. 0 cuts on the art's own edge (lettering). */
  marginMm?: number;
  /**
   * Fill everything the outside cannot reach. Right for a symbol (line art
   * becomes one solid piece); wrong for lettering, whose counters (the holes
   * in o, d, e) must stay open.
   */
  fillHoles?: boolean;
  /** How far the glue guide sits inside the piece's edge. */
  guideInsetMm?: number;
}

export async function traceSymbolPiece(
  group: string,
  boardW: number,
  boardH: number,
  opts: TraceOptions = {}
): Promise<SymbolPiece> {
  const marginMm = opts.marginMm ?? CUT_MARGIN_MM;
  const fillHoles = opts.fillHoles ?? true;
  const guideInsetMm = opts.guideInsetMm ?? GUIDE_INSET_MM;
  const box = groupBox(group, boardW, boardH);
  if (!(box.w > 0) || !(box.h > 0)) throw new Error("The symbol has no size to cut");
  const pad = marginMm + 2;
  const vx = box.x - pad;
  const vy = box.y - pad;
  const vw = box.w + pad * 2;
  const vh = box.h + pad * 2;
  const w = Math.ceil(vw * PX_PER_MM);
  const h = Math.ceil(vh * PX_PER_MM);

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" ` +
    `viewBox="${vx} ${vy} ${vw} ${vh}">${group}</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  let img: HTMLImageElement;
  try {
    img = await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;

  const ink = new Uint8Array(w * h);
  let inkCount = 0;
  for (let i = 0; i < ink.length; i++) {
    if (px[i * 4 + 3] > 64) {
      ink[i] = 1;
      inkCount++;
    }
  }
  if (!inkCount) throw new Error("The symbol drew nothing to cut");

  // Grow the ink by the cut margin.
  const toInk = distanceTo(ink, w, h);
  const grown = new Uint8Array(w * h);
  const margin = marginMm * PX_PER_MM;
  for (let i = 0; i < grown.length; i++) grown[i] = toInk[i] <= margin ? 1 : 0;

  // Fill every hole: flood the outside in from the border.
  const outside = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  const seed = (i: number) => {
    if (!grown[i] && !outside[i]) {
      outside[i] = 1;
      queue[tail++] = i;
    }
  };
  for (let x = 0; x < w; x++) {
    seed(x);
    seed((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    seed(y * w);
    seed(y * w + w - 1);
  }
  while (head < tail) {
    const i = queue[head++];
    const x = i % w;
    if (x > 0) seed(i - 1);
    if (x < w - 1) seed(i + 1);
    if (i >= w) seed(i - w);
    if (i < w * (h - 1)) seed(i + w);
  }
  const solidMask = new Uint8Array(w * h);
  let solidCount = 0;
  for (let i = 0; i < solidMask.length; i++) {
    if (fillHoles ? !outside[i] : grown[i]) {
      solidMask[i] = 1;
      solidCount++;
    }
  }

  // Glue guide: the piece pulled in from its edge.
  const empty = new Uint8Array(w * h);
  for (let i = 0; i < empty.length; i++) empty[i] = solidMask[i] ? 0 : 1;
  const toOutside = distanceTo(empty, w, h);
  const inset = guideInsetMm * PX_PER_MM;
  const guideMask = new Uint8Array(w * h);
  for (let i = 0; i < guideMask.length; i++) guideMask[i] = solidMask[i] && toOutside[i] > inset ? 1 : 0;

  const cutLoops = trace(solidMask, w, h);
  const guideLoops = trace(guideMask, w, h);

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const l of cutLoops)
    for (const [x, y] of l) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }

  return {
    x: vx + minX / PX_PER_MM,
    y: vy + minY / PX_PER_MM,
    w: (maxX - minX) / PX_PER_MM,
    h: (maxY - minY) / PX_PER_MM,
    cutD: toPathD(cutLoops, vx, vy),
    guideD: toPathD(guideLoops, vx, vy),
    islands: countOuter(cutLoops),
    // Ink before the margin was added, against the filled piece.
    solid: inkCount / solidCount > 0.75,
  };
}
