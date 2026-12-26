"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cutJobBoard, cutQueryForItem, type CutJobItem } from "@/lib/cutJob";
import type { PlacedMm } from "@/lib/frameArrange";
import { CUT_OP_LABEL, cutFileNotes } from "@/lib/cutFileShapes";
import { downloadText } from "@/lib/svgExport";
import { svgToLightburn, type LayerRun } from "@/lib/lightburnExport";
import type { CutLayerRole } from "@/lib/cutLayers";
import { CUT_LAYERS } from "@/lib/cutLayers";
import { traceSymbolPiece, type SymbolPiece } from "@/lib/symbolPiece";
import { engravedShapeFor, type EngravedPhotoShape } from "@/lib/handArt";

/**
 * Bench test: the design on screen, as files for the Longer Ray5.
 *
 * Development only (the product page renders this only outside production, and
 * the route it calls 404s in production). Three downloads:
 *
 *  - the cut file SVG at real millimetres, the same geometry the admin export
 *    builds, with the engraved photo placed in it as an image;
 *  - the photo on its own as a grayscale PNG at 254 DPI (0.1 mm), for when
 *    LightBurn is happier with the image imported separately;
 *  - a measurement sheet: every piece numbered with its size and its distance
 *    from the board's top-left corner.
 */

/** 0.1 mm line interval: the setting that cures banding on this machine. */
const PHOTO_DPI = 254;
/**
 * Starting points for a Longer Ray5 10W on hard maple / birch, from Longer's
 * own table (hardwood engrave ~40% at 2000 mm/min) and common 10 W diode
 * practice for cutting 3 mm stock. Starting points, not answers: run a test
 * grid on the actual board first.
 */
const RAY5_MAPLE: Partial<Record<CutLayerRole, LayerRun>> = {
  engrave: { speedMmMin: 2000, power: 40 },
  score: { speedMmMin: 1500, power: 25 },
  cut: { speedMmMin: 300, power: 100, passes: 3 },
  applique: { speedMmMin: 300, power: 100, passes: 3 },
};
const RAY5_PHOTO: LayerRun = { speedMmMin: 3000, power: 35 };
/**
 * The raised symbol is cut from a separate 3 mm sheet (birch ply or
 * basswood). Lighter engrave than on the maple board, since basswood marks
 * easily; the same 3-pass cut as the board outline.
 */
const RAY5_SYMBOL_SHEET: Partial<Record<CutLayerRole, LayerRun>> = {
  engrave: { speedMmMin: 2000, power: 30 },
  cut: { speedMmMin: 300, power: 100, passes: 3 },
};
/** Clear wood left around the pieces on the raised sheet, and between them. */
const SHEET_MARGIN_MM = 5;
const SHEET_GAP_MM = 4;
/** Letter strokes are thin, so the glue guide sits only a little inside them. */
const TEXT_GUIDE_INSET_MM = 0.4;

interface Props {
  /** The design on screen, as the order line it would become. */
  item: CutJobItem;
  /** Where everything sits in the preview right now. */
  measure: () => PlacedMm | undefined;
  photoUrl: string | null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src.slice(0, 40)}`));
    img.src = src;
  });
}

function shapePath(ctx: CanvasRenderingContext2D, shape: EngravedPhotoShape, w: number, h: number) {
  ctx.beginPath();
  switch (shape) {
    case "circle":
    case "oval":
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      break;
    case "rounded":
      ctx.roundRect(0, 0, w, h, Math.min(w, h) * 0.12);
      break;
    case "arch":
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.36);
      ctx.ellipse(w / 2, h * 0.36, w / 2, h * 0.36, 0, Math.PI, 0);
      ctx.lineTo(w, h);
      ctx.closePath();
      break;
    default:
      ctx.rect(0, 0, w, h);
  }
}

/**
 * The photo as LightBurn wants it: grayscale, levelled, lightly sharpened,
 * white (no burn) outside the shape. Dithering is left to LightBurn (Jarvis),
 * so the dot pitch follows whatever line interval is set at the machine.
 */
async function preparePhoto(src: string, shape: EngravedPhotoShape, wMm: number, hMm: number) {
  const img = await loadImage(src);
  const w = Math.round((wMm / 25.4) * PHOTO_DPI);
  const h = Math.round((hMm / 25.4) * PHOTO_DPI);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  // A clear background is bare wood, not black.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  ctx.drawImage(img, (w - img.naturalWidth * s) / 2, (h - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);

  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  const n = w * h;
  const lum = new Float32Array(n);
  const hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) {
    const v = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
    lum[i] = v;
    hist[Math.round(v)]++;
  }
  const pct = (p: number) => {
    let acc = 0;
    for (let v = 0; v < 256; v++) if ((acc += hist[v]) >= n * p) return v;
    return 255;
  };
  const lo = pct(0.01);
  const hi = Math.max(lo + 1, pct(0.99));
  for (let i = 0; i < n; i++) lum[i] = Math.pow(Math.min(1, Math.max(0, (lum[i] - lo) / (hi - lo))), 0.82);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const nb =
        lum[Math.max(0, y - 1) * w + x] + lum[Math.min(h - 1, y + 1) * w + x] +
        lum[y * w + Math.max(0, x - 1)] + lum[y * w + Math.min(w - 1, x + 1)];
      const v = Math.round(255 * Math.min(1, Math.max(0, lum[i] + 0.5 * (lum[i] - nb / 4))));
      px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = v;
      px[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(data, 0, 0);

  // White outside the shape: nothing burns there.
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const o = out.getContext("2d")!;
  o.fillStyle = "#fff";
  o.fillRect(0, 0, w, h);
  o.save();
  shapePath(o, shape, w, h);
  o.clip();
  o.drawImage(c, 0, 0);
  o.restore();
  return out.toDataURL("image/png");
}

function dataUrlDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

type PhotoBox = { x: number; y: number; w: number; h: number };
type Feature = { label: string; x: number; y: number; w: number; h: number; round?: boolean };

/** Reads every piece's box (mm) back out of the finished SVG. */
function measureFeatures(svgText: string, widthMm: number, heightMm: number): Feature[] {
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-9999px;top:0;width:800px;height:800px;visibility:hidden";
  host.innerHTML = svgText.replace(/<\?xml[^>]*>/, "").replace(/<!--[\s\S]*?-->/, "");
  document.body.appendChild(host);
  const svg = host.querySelector("svg")!;
  // Drawn at a known scale so screen boxes convert straight back to mm. Screen
  // boxes, not getBBox: the symbol carries its own transform, which getBBox ignores.
  const S = 3;
  svg.setAttribute("width", String(widthMm * S));
  svg.setAttribute("height", String(heightMm * S));
  const origin = svg.getBoundingClientRect();
  const how: Record<string, string> = {
    [CUT_LAYERS.engrave]: "engrave",
    [CUT_LAYERS.cut]: "cut",
    [CUT_LAYERS.score]: "score",
    [CUT_LAYERS.applique]: "raised appliqué",
  };
  const feats: Feature[] = [];
  for (const el of Array.from(svg.children)) {
    const op = el.getAttribute("data-op") ?? "";
    if (op === "outline") continue;
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) continue;
    const box = {
      x: (r.left - origin.left) / S,
      y: (r.top - origin.top) / S,
      w: r.width / S,
      h: r.height / S,
    };
    const round = el.tagName.toLowerCase() === "circle";
    const stroke = (el.getAttribute("stroke") ?? "none").toLowerCase();
    const colour = stroke !== "none" ? stroke : (el.getAttribute("fill") ?? "").toLowerCase();
    const what =
      el.getAttribute("data-lp-label") ??
      (op === "art" ? "Engraved photo" : (CUT_OP_LABEL[op] ?? "Shape"));
    const size = round ? `Ø ${box.w.toFixed(1)} mm` : `${box.w.toFixed(1)} × ${box.h.toFixed(1)} mm`;
    feats.push({ label: `${what}${how[colour] ? ` (${how[colour]})` : ""} · ${size}`, ...box, round });
  }
  host.remove();
  return feats;
}

async function measurementSheet(
  svgWithPhoto: string,
  widthMm: number,
  heightMm: number,
  feats: Feature[],
  opts: { title?: string; subtitle?: string; notes?: string[] } = {}
) {
  const PX = 4; // px per mm
  const M = 70 * PX; // margin for dimension lines
  const LIST_W = 620;
  const boardW = widthMm * PX;
  const boardH = heightMm * PX;
  const W = M + boardW + 60 + LIST_W;
  const H = Math.max(M + boardH + 140, 140 + feats.length * 46 + 200);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Board
  ctx.fillStyle = "#efdcb9";
  ctx.fillRect(M, M, boardW, boardH);
  // Cut file drawn over it, with lines thick enough to see.
  const visible = svgWithPhoto
    .replace(/stroke-width="0\.1"/g, 'stroke-width="0.5"')
    .replace(/<svg([^>]*)width="[^"]*mm"\s+height="[^"]*mm"/, `<svg$1width="${boardW}" height="${boardH}"`);
  const url = URL.createObjectURL(new Blob([visible], { type: "image/svg+xml" }));
  try {
    const img = await loadImage(url);
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(img, M, M, boardW, boardH);
    ctx.globalCompositeOperation = "source-over";
  } finally {
    URL.revokeObjectURL(url);
  }

  const ink = "#1d1f1e";
  const accent = "#b8924a";
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 2;
  ctx.font = "bold 26px Helvetica, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const arrow = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    for (const [x, y, ang] of [[x1, y1, a + Math.PI], [x2, y2, a]] as const) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 14 * Math.cos(ang - 0.4), y - 14 * Math.sin(ang - 0.4));
      ctx.lineTo(x - 14 * Math.cos(ang + 0.4), y - 14 * Math.sin(ang + 0.4));
      ctx.closePath();
      ctx.fill();
    }
  };

  // Overall size
  arrow(M, M - 60, M + boardW, M - 60);
  ctx.fillStyle = "#fff";
  ctx.fillRect(M + boardW / 2 - 170, M - 80, 340, 40);
  ctx.fillStyle = ink;
  ctx.fillText(`${widthMm} mm (${(widthMm / 25.4).toFixed(2)}″)`, M + boardW / 2, M - 60);
  arrow(M - 60, M, M - 60, M + boardH);
  ctx.save();
  ctx.translate(M - 60, M + boardH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "#fff";
  ctx.fillRect(-170, -20, 340, 40);
  ctx.fillStyle = ink;
  ctx.fillText(`${heightMm} mm (${(heightMm / 25.4).toFixed(2)}″)`, 0, 0);
  ctx.restore();

  // Numbered boxes on the board
  feats.forEach((f, i) => {
    const x = M + f.x * PX;
    const y = M + f.y * PX;
    ctx.strokeStyle = accent;
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    if (f.round) {
      ctx.beginPath();
      ctx.ellipse(x + (f.w * PX) / 2, y + (f.h * PX) / 2, (f.w * PX) / 2, (f.h * PX) / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else ctx.strokeRect(x, y, f.w * PX, f.h * PX);
    ctx.setLineDash([]);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 22px Helvetica, Arial, sans-serif";
    ctx.fillText(String(i + 1), x, y + 1);
  });

  // Key
  const lx = M + boardW + 60;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = ink;
  ctx.font = "bold 30px Helvetica, Arial, sans-serif";
  ctx.fillText(opts.title ?? "Lasting Paws · laser test", lx, 70);
  ctx.font = "20px Helvetica, Arial, sans-serif";
  ctx.fillStyle = "#555";
  ctx.fillText(opts.subtitle ?? `Board ${widthMm} × ${heightMm} mm · positions from TOP-LEFT corner`, lx, 104);
  feats.forEach((f, i) => {
    const y = 160 + i * 46;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(lx + 14, y - 7, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "bold 17px Helvetica, Arial, sans-serif";
    ctx.fillText(String(i + 1), lx + 14, y - 1);
    ctx.textAlign = "left";
    ctx.fillStyle = ink;
    ctx.font = "bold 19px Helvetica, Arial, sans-serif";
    ctx.fillText(f.label, lx + 38, y - 10);
    ctx.font = "17px Helvetica, Arial, sans-serif";
    ctx.fillStyle = "#555";
    ctx.fillText(
      `left ${f.x.toFixed(1)} mm · top ${f.y.toFixed(1)} mm · centre ${(f.x + f.w / 2).toFixed(1)}, ${(f.y + f.h / 2).toFixed(1)}`,
      lx + 38,
      y + 12
    );
  });
  const ny = 160 + feats.length * 46 + 20;
  ctx.font = "17px Helvetica, Arial, sans-serif";
  ctx.fillStyle = "#555";
  (opts.notes ?? [
    "LightBurn: import the SVG at 1:1. Black = engrave (fill), red = cut.",
    "Photo: Image mode, Jarvis dither, 0.1 mm line interval (254 DPI).",
    "Start near 40% power / 2000 mm/min on hardwood and run a test grid first.",
  ]).forEach((t, i) => ctx.fillText(t, lx, ny + i * 26));

  return c.toDataURL("image/png");
}

/** Two sheets one above the other, as one image. */
async function stackImages(top: string, bottom: string): Promise<string> {
  const [a, b] = await Promise.all([loadImage(top), loadImage(bottom)]);
  const gap = 40;
  const c = document.createElement("canvas");
  c.width = Math.max(a.width, b.width);
  c.height = a.height + gap + b.height;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(a, 0, 0);
  ctx.fillStyle = "#b8924a";
  ctx.fillRect(40, a.height + gap / 2 - 2, c.width - 80, 4);
  ctx.drawImage(b, 0, a.height + gap);
  return c.toDataURL("image/png");
}

export function LaserTestPanel(p: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const c = p.item.frameConfig;
  const board = cutJobBoard(p.item);
  const typed = p.item.personalization;
  const named = Boolean(typed?.petName?.trim());
  const pet = typed?.petName?.trim() || "Cody";
  const safe = pet.replace(/[^\p{L}\p{N}_-]/gu, "") || "piece";
  const base = `LP-TEST-${safe}-${board.widthMm}x${board.heightMm}mm`;

  async function buildSvg(): Promise<{
    svg: string;
    raisedSymbol: boolean;
    photoPng?: string;
    box?: PhotoBox;
  }> {
    const design: CutJobItem = {
      ...p.item,
      frameConfig: c && { ...c, placedMm: p.measure() },
    };
    // Same placeholders the preview shows while the fields are empty.
    const item: CutJobItem = named
      ? design
      : {
          ...design,
          personalization: {
            ...typed,
            petName: pet,
            dates: typed?.dates?.trim() || "2008–2025",
            engravingNote: typed?.engravingNote?.trim() || "Forever in our hearts",
          },
        };
    const q = new URLSearchParams(cutQueryForItem("LP-TEST", item));
    // A raised symbol is requested engraved, in black, so it can be lifted out
    // whole and turned into its own cut sheet plus a glue guide (see open()).
    const raisedSymbol = q.get("symStyle") === "raised";
    q.delete("symStyle");

    const res = await fetch(`/api/dev/cutfile?${q.toString()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Cut file failed (${res.status})`);
    let svg = await res.text();

    /* The engraved photo is not in the cut file, but the file says where it
     * goes and how big it is. That is read back rather than worked out again. */
    const note = cutFileNotes(svg).find((n) => n.includes("engraved photo"));
    const at = /Burn it (\d+) x (\d+) mm .*?([\d.]+) mm from the left and ([\d.]+) mm from the top/.exec(
      note ?? ""
    );
    if (!at || !c) return { svg, raisedSymbol };
    const [w, h, x, y] = at.slice(1).map(Number);
    const box: PhotoBox = { x, y, w, h };
    const photoPng = await preparePhoto(
      p.photoUrl || "/images/frame-builder/sample-pet-portrait.jpg",
      engravedShapeFor(c.photoFrameStyle),
      box.w,
      box.h
    );
    svg = svg
      .replace("<svg xmlns=\"http://www.w3.org/2000/svg\"", '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"')
      .replace(
        "</svg>",
        `  <image data-op="art" x="${box.x.toFixed(2)}" y="${box.y.toFixed(2)}" width="${box.w.toFixed(2)}" height="${box.h.toFixed(2)}" ` +
          `preserveAspectRatio="none" href="${photoPng}" xlink:href="${photoPng}"/>\n</svg>`
      );
    return { svg, raisedSymbol, photoPng, box };
  }

  /** One raised part, where it sits on the cut sheet. */
  type RaisedPart = { label: string; piece: SymbolPiece; x: number; y: number; art?: string };
  type RaisedSheet = { svg: string; lbrn: string; wMm: number; hMm: number; parts: RaisedPart[] };
  type Built = {
    svg: string;
    lbrn: string;
    sheet: string;
    photoPng?: string;
    box?: PhotoBox;
    raised?: RaisedSheet;
  };

  /**
   * Lift every raised part out of the board file and make it its own piece.
   *
   * Raised parts are the symbol (requested engraved, so it can be found as the
   * file's only <g>) and any lettering the cut file put on the green appliqué
   * layer. On the board each becomes a scored outline set in from the piece's
   * edge, so the glued piece hides it. The pieces go on one separate sheet at
   * 1:1, one under the other:
   *  - the symbol is cut 0.5 mm off its art with its holes filled, and its
   *    detail engraved unless it is a solid silhouette;
   *  - lettering is cut on its own edge with its counters kept, and joined
   *    script letters stay one piece because the outline is traced from what is
   *    drawn, not glyph by glyph.
   */
  async function splitRaised(
    svg: string,
    raisedSymbol: boolean
  ): Promise<{ svg: string; raised?: RaisedSheet }> {
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    const root = doc.documentElement;
    const ser = new XMLSerializer();
    const names: Record<string, string> = { name: "Name", sub: "Dates and quote" };
    type Found = { el: Element; label: string; art: string; text: boolean };
    const found: Found[] = [];
    for (const el of Array.from(root.children)) {
      const op = el.getAttribute("data-op") ?? "";
      // The guide for a piece is redrawn here from the piece itself.
      if (op.endsWith("-guide")) {
        el.remove();
        continue;
      }
      if (op === "symbol" && raisedSymbol) {
        found.push({ el, label: "Symbol", art: ser.serializeToString(el), text: false });
        continue;
      }
      if (names[op] && (el.getAttribute("stroke") || "").toLowerCase() === CUT_LAYERS.applique.toLowerCase()) {
        // Drawn filled for tracing, whatever the file used to mark the layer.
        const d = el.getAttribute("d") ?? "";
        found.push({ el, label: names[op], art: `<path d="${d}" fill="#000"/>`, text: true });
      }
    }
    if (!found.length) return { svg };

    const parts: RaisedPart[] = [];
    let y = SHEET_MARGIN_MM;
    let widest = 0;
    for (const f of found) {
      const piece = await traceSymbolPiece(f.art, board.widthMm, board.heightMm, f.text
        ? { marginMm: 0, fillHoles: false, guideInsetMm: TEXT_GUIDE_INSET_MM }
        : {});
      const guide = doc.createElementNS("http://www.w3.org/2000/svg", "path");
      guide.setAttribute("d", piece.guideD);
      guide.setAttribute("fill", "none");
      guide.setAttribute("stroke", CUT_LAYERS.score);
      guide.setAttribute("stroke-width", "0.1");
      guide.setAttribute("data-lp-label", `Raised ${f.label.toLowerCase()} glue guide`);
      root.replaceChild(guide, f.el);
      parts.push({
        label: f.label,
        piece,
        x: SHEET_MARGIN_MM,
        y,
        art: f.text || piece.solid ? undefined : f.art,
      });
      y += piece.h + SHEET_GAP_MM;
      widest = Math.max(widest, piece.w);
    }
    // The cut file's note about the green layer no longer applies: it is gone.
    const boardSvg = ser
      .serializeToString(doc)
      .replace(
        /GREEN = RAISED APPLIQUE[\s\S]*?glued proud of it\./,
        "BLUE OUTLINES under raised pieces = where each piece is glued. The pieces\n" +
          "     themselves are in the separate raised-pieces file, cut from 1/8in stock."
      );

    const wMm = Math.ceil(widest + SHEET_MARGIN_MM * 2);
    const hMm = Math.ceil(y - SHEET_GAP_MM + SHEET_MARGIN_MM);
    const body = parts
      .map((pt) => {
        const t = `translate(${(pt.x - pt.piece.x).toFixed(3)} ${(pt.y - pt.piece.y).toFixed(3)})`;
        return (
          (pt.art ? `  <g transform="${t}">\n  ${pt.art}\n  </g>\n` : "") +
          `  <path transform="${t}" d="${pt.piece.cutD}" fill="none" stroke="${CUT_LAYERS.cut}" stroke-width="0.1"/>\n`
        );
      })
      .join("");
    const list = parts
      .map((pt) => `${pt.label} ${pt.piece.w.toFixed(1)} x ${pt.piece.h.toFixed(1)} mm`)
      .join("; ");
    const sheetSvg = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Lasting Paws raised pieces — ${base} — cut from 1/8in (3 mm) birch ply or basswood at 1:1.
     ${list}.
     Black = engrave the detail first, red = cut the pieces out.
     Glue each over its scored outline on the board; the outline sits inside the piece's edge. -->
<svg xmlns="http://www.w3.org/2000/svg" width="${wMm}mm" height="${hMm}mm" viewBox="0 0 ${wMm} ${hMm}">
${body}</svg>
`;
    const lbrn = svgToLightburn(sheetSvg, {
      heightMm: hMm,
      reference: `${base}-raised`,
      settings: RAY5_SYMBOL_SHEET,
    });
    return { svg: boardSvg, raised: { svg: sheetSvg, lbrn, wMm, hMm, parts } };
  }
  const [built, setBuilt] = useState<Built | null>(null);

  /** Builds everything once, then shows the measurement sheet in a popup. */
  const open = async () => {
    setErr(null);
    setBusy("open");
    try {
      const builtSvg = await buildSvg();
      const { photoPng, box } = builtSvg;
      const split = await splitRaised(builtSvg.svg, builtSvg.raisedSymbol);
      const svg = split.svg;
      const feats = measureFeatures(svg, board.widthMm, board.heightMm);
      let sheet = await measurementSheet(svg, board.widthMm, board.heightMm, feats);
      if (split.raised) {
        const r = split.raised;
        const feats2: Feature[] = r.parts.map((pt) => ({
          label: `Raised ${pt.label.toLowerCase()} (cut) · ${pt.piece.w.toFixed(1)} × ${pt.piece.h.toFixed(1)} mm${
            pt.piece.islands > 1 ? ` · ${pt.piece.islands} pieces` : ""
          }`,
          x: pt.x,
          y: pt.y,
          w: pt.piece.w,
          h: pt.piece.h,
        }));
        const anyEngrave = r.parts.some((pt) => pt.art);
        const raisedSheet = await measurementSheet(r.svg, r.wMm, r.hMm, feats2, {
          title: "Raised pieces · separate sheet",
          subtitle: `Sheet ${r.wMm} × ${r.hMm} mm · 1/8″ (3 mm) birch ply or basswood`,
          notes: [
            anyEngrave
              ? "1. Engrave the detail (black): 30% at 2000 mm/min."
              : "1. Nothing to engrave: these are cut only.",
            "2. Cut them out (red): 100% at 300 mm/min × 3 passes. Test on scrap.",
            "3. Glue each over its blue scored outline on the board.",
            "Lettering is cut on its own edge: joined script stays one piece.",
          ],
        });
        sheet = await stackImages(sheet, raisedSheet);
      }
      const px = (mm: number) => Math.round((mm / 25.4) * PHOTO_DPI);
      const lbrn = svgToLightburn(svg.replace(/\s*<image [^>]*\/>/, ""), {
        heightMm: board.heightMm,
        reference: base,
        settings: RAY5_MAPLE,
        images:
          photoPng && box
            ? [
                {
                  pngDataUrl: photoPng,
                  xMm: box.x,
                  yMm: box.y,
                  wMm: box.w,
                  hMm: box.h,
                  pxW: px(box.w),
                  pxH: px(box.h),
                  run: RAY5_PHOTO,
                  intervalMm: 25.4 / PHOTO_DPI,
                },
              ]
            : undefined,
      });
      setBuilt({ svg, lbrn, sheet, photoPng, box, raised: split.raised });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  useEffect(() => {
    if (!built) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setBuilt(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [built]);

  const small: React.CSSProperties = { flex: "1 1 200px" };

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ width: "100%", marginTop: 10, borderStyle: "dashed" }}
        disabled={!!busy}
        onClick={open}
      >
        {busy ? "Building laser file…" : "Laser test — measurements & file"}
      </button>
      {err && <p style={{ color: "#e07a5f", fontSize: "0.85rem", marginTop: 6 }}>{err}</p>}

      {built && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Laser test: measurements and file"
          onClick={() => setBuilt(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2147483000,
            background: "rgba(10, 11, 10, 0.82)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#1d1f1e",
              border: "1px solid rgba(184, 146, 74, 0.5)",
              maxWidth: "min(1200px, 96vw)",
              maxHeight: "94vh",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              padding: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <strong style={{ letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--yellow)" }}>
                Laser test · {board.widthMm} × {board.heightMm} mm · Ray5 10W
              </strong>
              <button type="button" className="lp-test-fill-btn" onClick={() => setBuilt(null)}>
                Close
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={built.sheet}
              alt="Board layout with every piece numbered and measured"
              style={{ maxWidth: "100%", maxHeight: "66vh", objectFit: "contain", background: "#fff" }}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={small}
                onClick={() => downloadText(built.lbrn, `${base}.lbrn2`)}
              >
                {built.raised ? "Board — LightBurn (.lbrn2)" : "LightBurn file (.lbrn2)"}
              </button>
              {built.raised && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={small}
                  onClick={() => downloadText(built.raised!.lbrn, `${base}-raised-pieces.lbrn2`)}
                >
                  Raised pieces — LightBurn (.lbrn2)
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost"
                style={small}
                onClick={() => downloadText(built.svg, `${base}.svg`)}
              >
                {built.raised ? "Board SVG" : "SVG"}
              </button>
              {built.raised && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={small}
                  onClick={() => downloadText(built.raised!.svg, `${base}-raised-pieces.svg`)}
                >
                  Raised pieces SVG
                </button>
              )}
              {built.photoPng && built.box && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={small}
                  onClick={() =>
                    dataUrlDownload(
                      built.photoPng!,
                      `${base}-photo-${built.box!.w.toFixed(0)}x${built.box!.h.toFixed(0)}mm-at-${built.box!.x.toFixed(1)}-${built.box!.y.toFixed(1)}mm-${PHOTO_DPI}dpi.png`
                    )
                  }
                >
                  Photo only (PNG)
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost"
                style={small}
                onClick={() => dataUrlDownload(built.sheet, `${base}-measurements.png`)}
              >
                Save measurements (PNG)
              </button>
            </div>
            <p style={{ fontSize: "0.8rem", opacity: 0.75, margin: 0 }}>
              Open the .lbrn2 in LightBurn: layers, order and starting settings are filled in for a Ray5 10W on
              maple{built.photoPng ? " (photo: Image layer, Jarvis, 0.1 mm, 35% at 3000 mm/min)" : ""}; engrave 40% at
              2000 mm/min; cut 100% at 300 mm/min × 3. Run a test grid first, and switch off the Cut layer if the
              board is already cut to size.
              {built.raised &&
                " Raised pieces: run the second file on a 1/8″ (3 mm) sheet, then glue each piece over its blue scored outline on the board."}
            </p>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
