import type { WrapPaperId } from "@/data/wrap-papers";

export type WrapStyleCategory =
  | "Workshop Reference"
  | "True Sheet Folds"
  | "Paper Folds"
  | "Boxes & Folios"
  | "Fabric & Botanical"
  | "Specialty Craft";

export type WrapStyleId =
  | "ref-exact-scotch-tape"
  | "ref-gold-wax-seal"
  | "ref-simultaneous-bloom"
  | "ref-top-bottom-first"
  | "ref-double-tape-parcel"
  | "ref-ribbon-over-trapezoid"
  | "ref-jute-eucalyptus"
  | "ref-kraft-band-belly"
  | "sheet-classic-hospital"
  | "sheet-diagonal-diamond"
  | "sheet-japanese-naname"
  | "sheet-furoshiki-cloth"
  | "sheet-butcher-parcel"
  | "sheet-origami-pinwheel"
  | "sheet-double-tissue"
  | "sheet-vellum-overwrap"
  | "sheet-gatefold-envelope"
  | "sheet-botanical-apotheke"
  | "classic-parcel"
  | "furoshiki-cloth"
  | "naname-diagonal"
  | "archival-vellum"
  | "magnetic-box"
  | "telescope-lid"
  | "linen-dust-bag"
  | "rigid-slipcase"
  | "origami-pinwheel"
  | "botanical-tissue"
  | "postal-butcher"
  | "gatefold-belly-band"
  | "velvet-pouch"
  | "diagonal-sash"
  | "wood-crate-slide"
  | "accordion-pleat"
  | "layered-bouquet"
  | "leather-clamshell"
  | "ribbon-laced"
  | "letterpress-trifold";

export function isTrueSheetStyle(id: WrapStyleId): boolean {
  return id.startsWith("sheet-") || id.startsWith("ref-");
}

export function isWorkshopRefStyle(id: WrapStyleId): boolean {
  return id.startsWith("ref-");
}

export interface WrapStyleMeta {
  id: WrapStyleId;
  num: string;
  name: string;
  category: WrapStyleCategory;
  tagline: string;
  recommendedPaper: WrapPaperId;
  stages: string[];
}

export const WRAP_STYLE_CATALOG: WrapStyleMeta[] = [
  {
    id: "ref-exact-scotch-tape",
    num: "R1",
    name: "Workshop Reference · Clear Matte Tape",
    category: "Workshop Reference",
    tagline: "Exact 1:1 match to your reference: 3×3 pre-creased sheet folds into crisp trapezoids locked with frosted tape, then flips 180° for the front presentation label.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["3×3 wings fold", "Frosted tape", "180° flip", "Front label"],
  },
  {
    id: "ref-gold-wax-seal",
    num: "R2",
    name: "Workshop Reference · Molten Wax Paw Seal",
    category: "Workshop Reference",
    tagline: "3×3 pre-creased sheet folds into tapered trapezoids, stamps with Official Seal #07 antique-gold wax, flips 180°, and presses on the personalized cotton-paper label.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Side wings fold", "Seal #07 wax", "180° flip", "Front label"],
  },
  {
    id: "ref-simultaneous-bloom",
    num: "R3",
    name: "Workshop Reference · Synchronized 4-Side Fold",
    category: "Workshop Reference",
    tagline: "Left & right wings rise together off the wood planks, followed by top & bottom trapezoids sealed with a gold strip, flipped 180°, and labeled on the front.",
    recommendedPaper: "charcoal-gold",
    stages: ["Mirror side lift", "Gold seal strip", "180° flip", "Front label"],
  },
  {
    id: "ref-top-bottom-first",
    num: "R4",
    name: "Workshop Reference · Vertical-First Envelope",
    category: "Workshop Reference",
    tagline: "Top & bottom panels fold off the wood bench first, then left & right tapered trapezoids lock with tape, flip 180°, and receive the archival front label.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Ends fold first", "Center tape", "180° flip", "Front label"],
  },
  {
    id: "ref-double-tape-parcel",
    num: "R5",
    name: "Workshop Reference · Three-Point Archival Tape",
    category: "Workshop Reference",
    tagline: "Full 3×3 pre-creased wrap locked with three matte archival tape strips, then flipped 180° onto its seamless face with the personalized Lasting Paws label.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Side wings fold", "3-point tape", "180° flip", "Front label"],
  },
  {
    id: "ref-ribbon-over-trapezoid",
    num: "R6",
    name: "Workshop Reference · Trapezoid + Satin Ribbon",
    category: "Workshop Reference",
    tagline: "Exact 3×3 pre-creased trapezoid wrap on the rustic bench, dressed with antique-gold cross-ribbon, sculpted satin bow & pet tag.",
    recommendedPaper: "charcoal-gold",
    stages: ["3×3 sheet fold", "Satin cross-band", "Bow & name tag"],
  },
  {
    id: "ref-jute-eucalyptus",
    num: "R7",
    name: "Workshop Reference · Trapezoid + Jute & Eucalyptus",
    category: "Workshop Reference",
    tagline: "3×3 pre-creased wrap folds off the weathered wood bench into crisp trapezoids, bound with double jute twine & a fresh eucalyptus sprig.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["3×3 sheet fold", "Jute double-wrap", "Eucalyptus & tag"],
  },
  {
    id: "ref-kraft-band-belly",
    num: "R8",
    name: "Workshop Reference · Trapezoid + Gold Belly Band",
    category: "Workshop Reference",
    tagline: "3×3 pre-creased sheet folds cleanly into the tapered envelope, then an embossed antique-gold atelier belly band glides over the seam.",
    recommendedPaper: "forest-gold",
    stages: ["3×3 sheet fold", "Trapezoids lock", "Gold belly band"],
  },
  {
    id: "sheet-classic-hospital",
    num: "01",
    name: "Sheet Fold · Classic Hospital Corners",
    category: "True Sheet Folds",
    tagline: "Full cut sheet lies behind the frame on the bench — left/right wings and mitered ends physically lift off the table and fold over.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Side wings lift", "Ends miter & fold", "Ribbon & wax seal"],
  },
  {
    id: "sheet-diagonal-diamond",
    num: "02",
    name: "Sheet Fold · 45° Diamond Envelope",
    category: "True Sheet Folds",
    tagline: "A 45°-rotated square sheet sits behind the frame — all four protruding paper points rise from the bench into a sealed envelope.",
    recommendedPaper: "charcoal-gold",
    stages: ["Bottom point rises", "Side points fold", "Top flap & seal"],
  },
  {
    id: "sheet-japanese-naname",
    num: "03",
    name: "Sheet Fold · Japanese Naname Single-Sheet",
    category: "True Sheet Folds",
    tagline: "Authentic department-store rotated sheet behind the frame folds clockwise corner-by-corner with zero tape and a gold obi band.",
    recommendedPaper: "forest-gold",
    stages: ["Base corner lifts", "Diagonal sweep", "Final tuck & obi"],
  },
  {
    id: "sheet-furoshiki-cloth",
    num: "04",
    name: "Sheet Fold · Furoshiki Linen Cloth",
    category: "True Sheet Folds",
    tagline: "Square woven cotton cloth rests flat underneath the frame — top/bottom corners drape up, side ears lift and tie in a double knot.",
    recommendedPaper: "cream-cotton",
    stages: ["Top & bottom drape", "Side ears lift", "Center cloth knot"],
  },
  {
    id: "sheet-butcher-parcel",
    num: "05",
    name: "Sheet Fold · Butcher Kraft Parcel",
    category: "True Sheet Folds",
    tagline: "Oversized kraft roll sheet beneath the frame lifts up from the workbench into sharp postal flaps, gummed tape, twine & ink stamp.",
    recommendedPaper: "kraft-atelier",
    stages: ["Kraft wings lift", "Postal end flaps", "Tape, twine & stamp"],
  },
  {
    id: "sheet-origami-pinwheel",
    num: "06",
    name: "Sheet Fold · 4-Blade Pinwheel Sheet",
    category: "True Sheet Folds",
    tagline: "Four extended corner blades sit behind the frame and lift in a clockwise 3D cascade, uncovering the bench as they lock at center.",
    recommendedPaper: "forest-gold",
    stages: ["Blades 1 & 2 lift", "Blades 3 & 4 fold", "Center paw seal"],
  },
  {
    id: "sheet-double-tissue",
    num: "07",
    name: "Sheet Fold · Inner Tissue + Outer Sheet",
    category: "True Sheet Folds",
    tagline: "Two stacked sheets lie under the frame: cream inner tissue lifts and folds first, then dark outer paper rises from the bench over it.",
    recommendedPaper: "charcoal-gold",
    stages: ["Cream tissue folds", "Outer sheet lifts", "Satin bow & tag"],
  },
  {
    id: "sheet-vellum-overwrap",
    num: "08",
    name: "Sheet Fold · Translucent Vellum Sheet",
    category: "True Sheet Folds",
    tagline: "Frosted archival vellum sheet extends behind the frame, lifting off the dark bench into soft overlapping frosted folds with wax seal.",
    recommendedPaper: "stone-vellum",
    stages: ["Vellum wings lift", "V-flap folds down", "Gold wax seal"],
  },
  {
    id: "sheet-gatefold-envelope",
    num: "09",
    name: "Sheet Fold · Symmetrical Gatefold",
    category: "True Sheet Folds",
    tagline: "Top/bottom tuck flaps lift from the table first, then twin wide left & right wings rise in mirror-symmetry to a gold belly band.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Top/bottom tuck", "Twin wings rise", "Gold belly band"],
  },
  {
    id: "sheet-botanical-apotheke",
    num: "10",
    name: "Sheet Fold · Apothecary Pocket & Eucalyptus",
    category: "True Sheet Folds",
    tagline: "Unbleached linen-kraft sheet lifts from behind the frame into an editorial pocket pleat, tied in jute with a tucked eucalyptus sprig.",
    recommendedPaper: "kraft-atelier",
    stages: ["Pocket pleat fold", "End wings lift", "Jute & eucalyptus"],
  },
  {
    id: "classic-parcel",
    num: "11",
    name: "Classic Parcel Fold",
    category: "Paper Folds",
    tagline: "Left & right wings, mitered top/bottom flaps, satin cross-ribbon & gold wax paw seal.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Side wings", "Mitered ends", "Ribbon & seal"],
  },
  {
    id: "furoshiki-cloth",
    num: "12",
    name: "Japanese Furoshiki Cloth",
    category: "Fabric & Botanical",
    tagline: "Four diamond linen corners sweep inward and tie in a sculptural double-knot bow.",
    recommendedPaper: "cream-cotton",
    stages: ["Bottom & top drape", "Side sweep", "Double cloth knot"],
  },
  {
    id: "naname-diagonal",
    num: "13",
    name: "Naname Diagonal Wrap",
    category: "Paper Folds",
    tagline: "Department-store 45° rotated single-sheet fold with crisp pleats & gold obi band.",
    recommendedPaper: "charcoal-gold",
    stages: ["Diagonal tuck", "Pleated sweep", "Gold obi band"],
  },
  {
    id: "archival-vellum",
    num: "14",
    name: "Translucent Vellum Envelope",
    category: "Paper Folds",
    tagline: "Frosted translucent vellum sleeve lets the keepsake glow softly beneath a V-flap wax seal.",
    recommendedPaper: "stone-vellum",
    stages: ["Frosted sleeve", "V-flap fold", "Wax paw seal"],
  },
  {
    id: "magnetic-box",
    num: "15",
    name: "Magnetic Bookcloth Box",
    category: "Boxes & Folios",
    tagline: "Rigid matte-charcoal presentation lid swings shut on a left spine hinge with foil crest.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Box tray", "Hinged lid swing", "Gold foil crest"],
  },
  {
    id: "telescope-lid",
    num: "16",
    name: "Telescope Lift-Off Box",
    category: "Boxes & Folios",
    tagline: "Weighted rigid lid descends from above with tightening shadow & champagne belly band.",
    recommendedPaper: "forest-gold",
    stages: ["Lid descent", "Snug seat", "Grosgrain band"],
  },
  {
    id: "linen-dust-bag",
    num: "17",
    name: "Drawstring Linen Dust Bag",
    category: "Fabric & Botanical",
    tagline: "Unbleached cotton pouch glides up from below as twin cords cinch gathered fabric pleats.",
    recommendedPaper: "cream-cotton",
    stages: ["Pouch slide", "Cord pull", "Gathered cinch"],
  },
  {
    id: "rigid-slipcase",
    num: "18",
    name: "Thumb-Notch Rigid Slipcase",
    category: "Boxes & Folios",
    tagline: "Precision charcoal archival sleeve glides across from the right with thumb cutout & spine.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Sleeve entry", "Full slide", "Gold spine stamp"],
  },
  {
    id: "origami-pinwheel",
    num: "19",
    name: "Origami Pinwheel Fold",
    category: "Paper Folds",
    tagline: "Four triangular corner blades fold clockwise into a locked geometric pinwheel seam.",
    recommendedPaper: "forest-gold",
    stages: ["Blades 1 & 2", "Blades 3 & 4", "Center lock seal"],
  },
  {
    id: "botanical-tissue",
    num: "20",
    name: "Botanical Tissue & Eucalyptus",
    category: "Fabric & Botanical",
    tagline: "Soft florist tissue folds diagonally, tied with braided jute & tucked eucalyptus sprig.",
    recommendedPaper: "kraft-atelier",
    stages: ["Tissue fold", "Jute double-wrap", "Eucalyptus tuck"],
  },
  {
    id: "postal-butcher",
    num: "21",
    name: "Workshop Postal Parcel",
    category: "Specialty Craft",
    tagline: "Kraft butcher paper, crisp kraft tape strips, baker's twine & Schaumburg ink stamp.",
    recommendedPaper: "kraft-atelier",
    stages: ["Kraft wrap", "Tape & twine", "Workshop stamp"],
  },
  {
    id: "gatefold-belly-band",
    num: "22",
    name: "Gatefold Doors & Belly Band",
    category: "Boxes & Folios",
    tagline: "Dual symmetrical doors swing shut to a crisp center seam, locked by a sliding gold belly band.",
    recommendedPaper: "charcoal-gold",
    stages: ["Twin doors close", "Center seam", "Belly band slide"],
  },
  {
    id: "velvet-pouch",
    num: "23",
    name: "Plush Velvet Keepsake Wrap",
    category: "Fabric & Botanical",
    tagline: "Deep forest-charcoal velvet drapes from all sides, cinched with braided gold cord & tassels.",
    recommendedPaper: "forest-gold",
    stages: ["Velvet drape", "Sheen settle", "Gold tassel cord"],
  },
  {
    id: "diagonal-sash",
    num: "24",
    name: "45° Editorial Corner Sash",
    category: "Specialty Craft",
    tagline: "Dramatic diagonal half-fold meets an opposing gold-edged flap, locked with a brass rivet.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Lower half-fold", "Upper gold flap", "Brass rivet"],
  },
  {
    id: "wood-crate-slide",
    num: "25",
    name: "Slide-Top Birch Wood Crate",
    category: "Boxes & Folios",
    tagline: "Baltic birch slide lid glides down tongue-and-groove walnut rails with laser-burned mark.",
    recommendedPaper: "kraft-atelier",
    stages: ["Walnut rails", "Birch lid slide", "Laser burn crest"],
  },
  {
    id: "accordion-pleat",
    num: "26",
    name: "Accordion Pleated Fan",
    category: "Specialty Craft",
    tagline: "Six crisp zig-zag architectural pleats fan across the frame, secured by a slim gold clasp.",
    recommendedPaper: "stone-vellum",
    stages: ["Pleats unfold", "Ridges settle", "Gold clasp band"],
  },
  {
    id: "layered-bouquet",
    num: "27",
    name: "Double-Tissue Boutique Wrap",
    category: "Fabric & Botanical",
    tagline: "Inner cream tissue petals nestle inside dark charcoal outer paper with a 4-loop satin bow.",
    recommendedPaper: "charcoal-gold",
    stages: ["Inner tissue", "Outer charcoal", "4-loop satin bow"],
  },
  {
    id: "leather-clamshell",
    num: "28",
    name: "Leather-Strapped Folio",
    category: "Boxes & Folios",
    tagline: "Heirloom album cover closes with brass corner guards and a saddle-tan buckled leather strap.",
    recommendedPaper: "charcoal-woodgrain",
    stages: ["Folio close", "Brass corners", "Leather buckle"],
  },
  {
    id: "ribbon-laced",
    num: "29",
    name: "Silk-Laced Corset Parcel",
    category: "Specialty Craft",
    tagline: "Dual flaps leave a narrow brass-eyelet reveal channel pulled tight by criss-cross gold silk.",
    recommendedPaper: "forest-gold",
    stages: ["Eyelet panels", "Criss-cross lace", "Bottom bow tie"],
  },
  {
    id: "letterpress-trifold",
    num: "30",
    name: "Deckled Letterpress Tri-Fold",
    category: "Paper Folds",
    tagline: "Heavy cotton archival stock folds bottom-up & top-down with blind deboss and molten wax seal.",
    recommendedPaper: "cream-cotton",
    stages: ["Lower fold", "Deckled top fold", "Molten wax seal"],
  },
];

export interface WrapRenderAssets {
  paperImg: HTMLImageElement | null;
  paperColor: string;
  paperDark: boolean;
  benchImg?: HTMLImageElement | null;
  labelImg?: HTMLImageElement | null;
  walnutImg: HTMLImageElement | null;
  birchImg: HTMLImageElement | null;
  clayImg: HTMLImageElement | null;
  vialImg: HTMLImageElement | null;
  portraitImg: HTMLImageElement | null;
  collarImg: HTMLImageElement | null;
  /** 9-slice moulding sheet, the same art the live builder uses for its
   *  mitred outer frame. Null falls back to a flat walnut fill. */
  mouldingImg?: HTMLImageElement | null;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function seg(p: number, a: number, b: number): number {
  return clamp01((p - a) / (b - a));
}

function easeOut(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOut(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function fillCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  fallback: string,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.fillStyle = fallback;
  ctx.fillRect(x, y, w, h);
  if (img && img.complete && img.naturalWidth > 0) {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
}

function drawPolyPaper(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  img: HTMLImageElement | null,
  fallback: string,
  stageW: number,
  stageH: number,
  opts?: {
    shade?: number;
    edgeGlow?: number;
    shadow?: { dx: number; dy: number; blur: number; alpha: number };
    alpha?: number;
    tint?: string;
    border?: { color: string; width: number };
  }
) {
  ctx.save();
  if (opts?.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts?.shadow && opts.shadow.alpha > 0.004) {
    ctx.shadowColor = `rgba(8, 6, 4, ${Math.min(0.85, opts.shadow.alpha).toFixed(3)})`;
    ctx.shadowBlur = opts.shadow.blur;
    ctx.shadowOffsetX = opts.shadow.dx;
    ctx.shadowOffsetY = opts.shadow.dy;
  }

  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  ctx.fillStyle = fallback;
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    const sc = Math.max(stageW / img.naturalWidth, stageH / img.naturalHeight);
    const dw = img.naturalWidth * sc;
    const dh = img.naturalHeight * sc;
    ctx.drawImage(img, (stageW - dw) / 2, (stageH - dh) / 2, dw, dh);
  }
  if (opts?.tint) {
    ctx.fillStyle = opts.tint;
    ctx.fillRect(0, 0, stageW, stageH);
  }
  if (opts?.shade && opts.shade > 0.005) {
    ctx.fillStyle = `rgba(0,0,0,${opts.shade.toFixed(3)})`;
    ctx.fillRect(0, 0, stageW, stageH);
  }
  ctx.restore();

  if (opts?.edgeGlow && opts.edgeGlow > 0.005) {
    ctx.save();
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.strokeStyle = `rgba(240, 224, 192, ${opts.edgeGlow.toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
  if (opts?.border) {
    ctx.save();
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.strokeStyle = opts.border.color;
    ctx.lineWidth = opts.border.width;
    ctx.stroke();
    ctx.restore();
  }
}

let cachedEngineSealImg: HTMLImageElement | null = null;
function getEngineSealImg(): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  if (!cachedEngineSealImg) {
    const img = new Image();
    img.src = "/images/wax-seals/seal-07.svg";
    cachedEngineSealImg = img;
  }
  return cachedEngineSealImg.complete && cachedEngineSealImg.naturalWidth > 0
    ? cachedEngineSealImg
    : null;
}

let cachedEngineLabelImg: HTMLImageElement | null = null;
function getEngineLabelImg(): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  if (!cachedEngineLabelImg) {
    const img = new Image();
    img.src = "/images/wrap-papers/parcel-label-cream.jpg";
    cachedEngineLabelImg = img;
  }
  return cachedEngineLabelImg.complete && cachedEngineLabelImg.naturalWidth > 0
    ? cachedEngineLabelImg
    : null;
}

/**
 * Draws the Nano Banana archival cotton-paper & antique-gold presentation label
 * printed in the official Lasting Paws Barlow Condensed 900 logo/headline font.
 */
function drawNanoBananaParcelLabel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  bw: number,
  petName: string,
  progress: number,
  labelImg: HTMLImageElement | null
) {
  if (progress <= 0.01) return;
  const e = easeOut(progress);
  const lw = bw * 0.72;
  const lh = lw * (634 / 1024);
  const sc = 0.86 + 0.14 * e;
  const liftY = -(1 - e) * 18;

  ctx.save();
  ctx.translate(cx, cy + liftY);
  ctx.scale(sc, sc);
  ctx.globalAlpha = clamp01(progress * 2.2);

  // Soft archival paper cast shadow onto wrapping paper
  ctx.shadowColor = `rgba(8, 5, 2, ${(0.42 * e).toFixed(3)})`;
  ctx.shadowBlur = 10 + (1 - e) * 14;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 3 + (1 - e) * 10;

  if (labelImg && labelImg.complete && labelImg.naturalWidth > 0) {
    ctx.drawImage(labelImg, -lw / 2, -lh / 2, lw, lh);
  } else {
    ctx.fillStyle = "#F3ECE0";
    ctx.fillRect(-lw / 2, -lh / 2, lw, lh);
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#B8924A";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-lw / 2 + 5, -lh / 2 + 5, lw - 10, lh - 10);
  }

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;

  const displayFamily =
    typeof window !== "undefined"
      ? getComputedStyle(document.documentElement)
          .getPropertyValue("--font-barlow-condensed")
          .trim() || '"Barlow Condensed", sans-serif'
      : '"Barlow Condensed", sans-serif';

  const heroName = (petName.trim() || "Cody").toUpperCase();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Eyebrow below debossed gold paw
  ctx.fillStyle = "#8C6D34";
  ctx.font = `800 ${Math.max(4.5, lw * 0.042).toFixed(1)}px ${displayFamily}`;
  ctx.fillText("IN LOVING MEMORY OF", 0, -lh * 0.12);

  // Bold Barlow Condensed 900 hero name matching Lasting Paws logo & headlines
  let namePx = Math.max(10, lw * (heroName.length > 10 ? 0.15 : 0.21));
  ctx.fillStyle = "#1F2321";
  while (namePx > 8) {
    ctx.font = `900 ${namePx.toFixed(1)}px ${displayFamily}`;
    if (ctx.measureText(heroName).width <= lw * 0.78) break;
    namePx -= 1;
  }
  ctx.fillText(heroName, 0, lh * 0.09);

  // Fine gold rule
  ctx.strokeStyle = "rgba(184, 146, 74, 0.55)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-lw * 0.16, lh * 0.24);
  ctx.lineTo(lw * 0.16, lh * 0.24);
  ctx.stroke();

  // Footer
  ctx.fillStyle = "#6E5D49";
  ctx.font = `800 ${Math.max(4.2, lw * 0.036).toFixed(1)}px ${displayFamily}`;
  ctx.fillText("LASTING PAWS · SCHAUMBURG, IL", 0, lh * 0.33);

  ctx.restore();
}

function drawWaxPawSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  progress: number,
  colorMain = "#C8A054",
  colorDeep = "#8A6728"
) {
  if (progress <= 0.01) return;
  const sc = 0.25 + 0.75 * easeBack(progress);
  const officialImg = colorMain === "#1F2321" ? null : getEngineSealImg();
  if (officialImg) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.globalAlpha = clamp01(progress * 2.2);
    const sz = r * 2.45;
    ctx.drawImage(officialImg, -sz / 2, -sz / 2, sz, sz);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.globalAlpha = clamp01(progress * 2.2);

  ctx.shadowColor = "rgba(0,0,0,0.52)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const ang = (i / 40) * Math.PI * 2;
    const rad = r * (1 + 0.065 * Math.sin(ang * 5 + 0.4) + 0.035 * Math.cos(ang * 9));
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.1, 0, 0, r * 1.15);
  g.addColorStop(0, "#E7C57A");
  g.addColorStop(0.52, colorMain);
  g.addColorStop(1, colorDeep);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(62, 42, 12, 0.5)";
  ctx.lineWidth = Math.max(1.2, r * 0.08);
  ctx.stroke();

  ctx.fillStyle = "rgba(68, 46, 14, 0.72)";
  const pr = r * 0.24;
  ctx.beginPath();
  ctx.ellipse(0, pr * 0.55, pr * 1.12, pr * 0.84, 0, 0, Math.PI * 2);
  ctx.fill();
  const toes: [number, number, number][] = [
    [-pr * 1.05, -pr * 0.42, -0.32],
    [-pr * 0.36, -pr * 0.92, -0.1],
    [pr * 0.36, -pr * 0.92, 0.1],
    [pr * 1.05, -pr * 0.42, 0.32],
  ];
  for (const [tx, ty, rot] of toes) {
    ctx.beginPath();
    ctx.ellipse(tx, ty, pr * 0.36, pr * 0.48, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGiftTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  petName: string,
  progress: number,
  angle = -0.18,
  scale = 1
) {
  if (progress <= 0.01) return;
  const e = easeOut(progress);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle - (1 - e) * 0.28);
  ctx.scale(scale, scale);
  ctx.globalAlpha = e;
  ctx.shadowColor = "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 3;

  const tw = 64;
  const th = 28;
  ctx.beginPath();
  ctx.moveTo(0, -th / 2);
  ctx.lineTo(tw, -th / 2);
  ctx.lineTo(tw, th / 2);
  ctx.lineTo(0, th / 2);
  ctx.lineTo(-9, 0);
  ctx.closePath();
  ctx.fillStyle = "#EDE4D6";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(184, 146, 74, 0.7)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-2, 0, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = "#2A241E";
  ctx.fill();

  ctx.fillStyle = "#8C6A2E";
  ctx.font = "700 6.5px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("LASTING PAWS", 6, -3);

  ctx.fillStyle = "#1F2321";
  ctx.font = "700 10px Georgia, serif";
  ctx.fillText(`For ${petName || "Cody"}`, 6, 8.5);
  ctx.restore();
}

function drawRibbonBand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  hi: string,
  dark: string,
  horizontal: boolean
) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  const g = horizontal
    ? ctx.createLinearGradient(x, y, x, y + h)
    : ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, dark);
  g.addColorStop(0.25, base);
  g.addColorStop(0.5, hi);
  g.addColorStop(0.78, base);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function drawSatinBow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  progress: number,
  color = "#C8A054",
  dark = "#7E5B1E"
) {
  if (progress <= 0.01) return;
  const sc = easeBack(progress);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.globalAlpha = clamp01(progress * 2);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 3;

  ctx.fillStyle = dark;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dir * r * 0.72, r * 1.15);
    ctx.lineTo(dir * r * 0.42, r * 1.0);
    ctx.lineTo(dir * r * 0.28, r * 1.25);
    ctx.closePath();
    ctx.fill();
  }

  const loops: [number, number, number][] = [
    [-0.45, 0.95, 0.44],
    [0.45, 0.95, 0.44],
    [-0.12, 1.08, 0.36],
    [0.12, 1.08, 0.36],
  ];
  for (const [ang, rx, ry] of loops) {
    ctx.save();
    ctx.rotate(ang);
    const dir = ang < 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(dir * r * 0.56, 0, r * rx * 0.6, r * ry * 0.6, 0, 0, Math.PI * 2);
    const g = ctx.createLinearGradient(0, -r * 0.4, 0, r * 0.4);
    g.addColorStop(0, "#E7C57A");
    g.addColorStop(0.5, color);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "rgba(60,40,10,0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.roundRect(-r * 0.22, -r * 0.2, r * 0.44, r * 0.4, 4);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawEucalyptusSprig(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  progress: number
) {
  if (progress <= 0.01) return;
  const e = easeOut(progress);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.62);
  ctx.globalAlpha = e;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;

  const curLen = len * e;
  ctx.beginPath();
  ctx.moveTo(-curLen * 0.45, 0);
  ctx.quadraticCurveTo(0, -4, curLen * 0.55, 2);
  ctx.strokeStyle = "#4F6248";
  ctx.lineWidth = 2;
  ctx.stroke();

  const leafCount = 7;
  for (let i = 0; i < leafCount; i++) {
    const f = i / (leafCount - 1);
    const lx = -curLen * 0.32 + f * curLen * 0.82;
    const side = i % 2 === 0 ? -1 : 1;
    const lr = (7 + (1 - Math.abs(f - 0.5)) * 4) * e;
    ctx.save();
    ctx.translate(lx, side * 6);
    ctx.rotate(side * 0.65);
    ctx.beginPath();
    ctx.ellipse(0, 0, lr * 0.85, lr * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? "#6C8568" : "#556E53";
    ctx.fill();
    ctx.strokeStyle = "rgba(210, 228, 204, 0.35)";
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  Keepsake plaque — true-scale port of the live flat frame builder.         */
/*                                                                            */
/*  Every fraction below was measured off the real builder DOM at 10x12       */
/*  (interior 8.94" x 10.95"), so the canvas plaque and the product page      */
/*  agree on proportion. The clay disc is the thing that matters most: it is  */
/*  a real 4.25" paw recess, a little under half the interior width, not the  */
/*  small token disc the canvas used to draw.                                 */
/* -------------------------------------------------------------------------- */

/** Reference plaque interior, in inches, as the builder lays it out. */
const KP_IW = 8.94;
const KP_IH = 10.95;
/** Gap the builder keeps between inserts, and its interior padding. */
const KP_GAP = 0.3;
const KP_PAD = 0.25;
/** True insert sizes in inches. */
const KP_CLAY_SLOT = 4.39;
const KP_CLAY_DISC = 4.25;
const KP_VIAL_W = 0.63;
const KP_VIAL_H = 1.77;
const KP_PHOTO = 2.6;
/** Photo aperture as a fraction of its outer frame (mat width). */
const KP_PHOTO_APERTURE = 0.851;
/** Top of the insert row, and the text block, as fractions of interior height. */
const KP_ROW_Y = 0.1151;
const KP_SYMBOL_Y = 0.573;
const KP_NAME_BASE = 0.715;
const KP_SUB_BASE = 0.783;
const KP_COLLAR_Y = 0.9197;
const KP_COLLAR_H = 0.0575;
/** Moulding width as a fraction of the plaque's outer width. */
const KP_MOULD = 0.0663;

/**
 * Draw a 9-slice bitmap the way CSS border-image does, so the mitred corners
 * of the photographed moulding stay sharp instead of being stretched.
 */
function drawNineSlice(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  sliceFrac: number,
  x: number,
  y: number,
  w: number,
  h: number,
  destBorder: number
) {
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  const sl = sw * sliceFrac;
  const st = sh * sliceFrac;
  // Never let the drawn border eat more than half the box.
  const b = Math.min(destBorder, w / 2 - 0.5, h / 2 - 0.5);
  const mw = Math.max(0, w - b * 2);
  const mh = Math.max(0, h - b * 2);
  const msw = Math.max(1, sw - sl * 2);
  const msh = Math.max(1, sh - st * 2);
  const put = (
    sx: number, sy: number, sWid: number, sHei: number,
    dx: number, dy: number, dWid: number, dHei: number
  ) => {
    if (sWid <= 0 || sHei <= 0 || dWid <= 0 || dHei <= 0) return;
    ctx.drawImage(img, sx, sy, sWid, sHei, dx, dy, dWid, dHei);
  };
  // corners
  put(0, 0, sl, st, x, y, b, b);
  put(sw - sl, 0, sl, st, x + w - b, y, b, b);
  put(0, sh - st, sl, st, x, y + h - b, b, b);
  put(sw - sl, sh - st, sl, st, x + w - b, y + h - b, b, b);
  // edges
  put(sl, 0, msw, st, x + b, y, mw, b);
  put(sl, sh - st, msw, st, x + b, y + h - b, mw, b);
  put(0, st, sl, msh, x, y + b, b, mh);
  put(sw - sl, st, sl, msh, x + w - b, y + b, b, mh);
}

/** Small pill tag the builder puts under the clay and the vial. */
function drawSizeTag(
  ctx: CanvasRenderingContext2D,
  label: string,
  cx: number,
  cy: number,
  h: number
) {
  const fs = Math.max(5, h * 0.62);
  ctx.font = `600 ${fs}px ui-sans-serif, system-ui, sans-serif`;
  const w = ctx.measureText(label).width + h * 0.9;
  const r = h / 2;
  const x = cx - w / 2;
  const y = cy - h / 2;
  ctx.save();
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
  ctx.fillStyle = "rgba(28, 17, 8, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(214, 178, 116, 0.55)";
  ctx.lineWidth = Math.max(0.5, h * 0.06);
  ctx.stroke();
  ctx.fillStyle = "#E8C98D";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, cx, cy + h * 0.04);
  ctx.restore();
  ctx.textBaseline = "alphabetic";
}

/**
 * Burned-in paw mark. Drawn as vector pads rather than set as an emoji
 * glyph, which renders in full colour on most platforms and reads as a
 * sticker instead of an engraving.
 */
function drawEngravedPaw(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  const pad = (dx: number, dy: number, rx: number, ry: number, rot: number) => {
    ctx.save();
    ctx.translate(cx + dx * size, cy + dy * size);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * size, ry * size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  ctx.save();
  ctx.fillStyle = "rgba(74, 45, 21, 0.88)";
  pad(0, 0.2, 0.3, 0.24, 0);
  pad(-0.33, -0.1, 0.12, 0.17, -22);
  pad(-0.115, -0.29, 0.125, 0.185, -8);
  pad(0.115, -0.29, 0.125, 0.185, 8);
  pad(0.33, -0.1, 0.12, 0.17, 22);
  ctx.restore();
}

export function drawKeepsakeFrameOnly(
  ctx: CanvasRenderingContext2D,
  box: Rect,
  assets: WrapRenderAssets,
  petName: string
) {
  /* ---- outer moulding, mitred ------------------------------------------ */
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.62)";
  ctx.shadowBlur = Math.max(10, box.w * 0.06);
  ctx.shadowOffsetY = Math.max(5, box.h * 0.022);
  ctx.fillStyle = "#43291A";
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.restore();

  const mould = Math.max(3, box.w * KP_MOULD);
  const moulding = assets.mouldingImg;
  if (moulding && moulding.complete && moulding.naturalWidth > 0) {
    drawNineSlice(ctx, moulding, 44 / 382, box.x, box.y, box.w, box.h, mould);
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    fillCoverImage(ctx, assets.walnutImg, "#5A3A24", box.x, box.y, box.w, box.h);
    // Fake the mitre with corner-to-corner shading so it still reads as a frame.
    ctx.strokeStyle = "rgba(24, 13, 6, 0.42)";
    ctx.lineWidth = Math.max(0.6, box.w * 0.004);
    ctx.beginPath();
    ctx.moveTo(box.x, box.y);
    ctx.lineTo(box.x + mould, box.y + mould);
    ctx.moveTo(box.x + box.w, box.y);
    ctx.lineTo(box.x + box.w - mould, box.y + mould);
    ctx.moveTo(box.x, box.y + box.h);
    ctx.lineTo(box.x + mould, box.y + box.h - mould);
    ctx.moveTo(box.x + box.w, box.y + box.h);
    ctx.lineTo(box.x + box.w - mould, box.y + box.h - mould);
    ctx.stroke();
    ctx.restore();
  }

  /* ---- backer board ----------------------------------------------------- */
  const ix = box.x + mould;
  const iy = box.y + mould;
  const iw = box.w - mould * 2;
  const ih = box.h - mould * 2;
  if (iw <= 4 || ih <= 4) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(ix, iy, iw, ih);
  ctx.clip();
  fillCoverImage(ctx, assets.birchImg, "#E5CFA9", ix, iy, iw, ih);
  // Rebate shadow: the backer sits down inside the moulding.
  const rebate = ctx.createLinearGradient(ix, iy, ix, iy + ih * 0.1);
  rebate.addColorStop(0, "rgba(40, 22, 9, 0.38)");
  rebate.addColorStop(1, "rgba(40, 22, 9, 0)");
  ctx.fillStyle = rebate;
  ctx.fillRect(ix, iy, iw, ih * 0.1);

  // Inches -> canvas, using the measured reference interior.
  const ux = iw / KP_IW;
  const uy = ih / KP_IH;
  const X = (inches: number) => ix + inches * ux;
  const Y = (inches: number) => iy + inches * uy;

  /* ---- insert row, packed the way the builder packs it ------------------ */
  const avail = KP_IW - KP_PAD * 2;
  type Piece = { kind: "clay" | "vial" | "photo"; w: number };
  const wanted: Piece[] = [
    { kind: "clay", w: KP_CLAY_SLOT },
    { kind: "vial", w: KP_VIAL_W },
    { kind: "photo", w: KP_PHOTO },
  ];
  // Drop from the right until the row fits, exactly as the builder does when
  // a piece cannot be given its real footprint.
  const row: Piece[] = [];
  for (const p of wanted) {
    const next = [...row, p];
    const total = next.reduce((a, b) => a + b.w, 0) + KP_GAP * (next.length - 1);
    if (total <= avail) row.push(p);
  }
  const rowW = row.reduce((a, b) => a + b.w, 0) + KP_GAP * (row.length - 1);
  let cursor = KP_PAD + (avail - rowW) / 2;
  const rowTop = KP_ROW_Y * KP_IH;
  const rowMid = rowTop + KP_CLAY_SLOT / 2;

  for (const p of row) {
    const cxIn = cursor + p.w / 2;

    if (p.kind === "clay") {
      const r = (KP_CLAY_DISC / 2) * ux;
      const cx = X(cxIn);
      const cy = Y(rowMid);
      // Recess: the disc is sunk into the board, so the shadow is inside.
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.035, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(52, 31, 14, 0.5)";
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#C9B9A2";
      ctx.fill();
      ctx.clip();
      if (assets.clayImg && assets.clayImg.complete && assets.clayImg.naturalWidth > 0) {
        ctx.drawImage(assets.clayImg, cx - r, cy - r, r * 2, r * 2);
      }
      const lip = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.4, cy + r);
      lip.addColorStop(0, "rgba(60, 38, 18, 0.28)");
      lip.addColorStop(0.45, "rgba(60, 38, 18, 0)");
      ctx.fillStyle = lip;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      drawSizeTag(ctx, '4.25" Ø', cx, Y(rowTop + KP_CLAY_SLOT + 0.22), Math.max(7, uy * 0.4));
    }

    if (p.kind === "vial") {
      const vw = KP_VIAL_W * ux;
      const vh = KP_VIAL_H * uy;
      const vx = X(cxIn) - vw / 2;
      const vy = Y(rowMid) - vh / 2;
      ctx.save();
      ctx.fillStyle = "rgba(48, 29, 13, 0.42)";
      ctx.fillRect(vx - vw * 0.12, vy + vh * 0.04, vw * 1.24, vh * 0.98);
      ctx.restore();
      if (assets.vialImg && assets.vialImg.complete && assets.vialImg.naturalWidth > 0) {
        ctx.drawImage(assets.vialImg, vx, vy, vw, vh);
      } else {
        ctx.fillStyle = "#6B523A";
        ctx.fillRect(vx, vy, vw, vh);
      }
      drawSizeTag(ctx, "5 ml", X(cxIn), Y(rowMid + KP_VIAL_H / 2 + 0.28), Math.max(6, uy * 0.34));
    }

    if (p.kind === "photo") {
      const ps = KP_PHOTO * ux;
      const px = X(cxIn) - ps / 2;
      const py = Y(rowMid) - ps / 2;
      // Proud photo frame: drop shadow down-right.
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = ps * 0.1;
      ctx.shadowOffsetY = ps * 0.045;
      ctx.fillStyle = "#3D2617";
      ctx.fillRect(px, py, ps, ps);
      ctx.restore();
      const ap = ps * KP_PHOTO_APERTURE;
      const apx = px + (ps - ap) / 2;
      const apy = py + (ps - ap) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(apx, apy, ap, ap);
      ctx.clip();
      fillCoverImage(ctx, assets.portraitImg, "#C5A888", apx, apy, ap, ap);
      ctx.restore();
      ctx.strokeStyle = "rgba(20, 11, 4, 0.5)";
      ctx.lineWidth = Math.max(0.5, ps * 0.012);
      ctx.strokeRect(apx, apy, ap, ap);
    }

    cursor += p.w + KP_GAP;
  }

  /* ---- engraving: symbol, name, dates ----------------------------------- */
  const midX = ix + iw / 2;
  ctx.textAlign = "center";

  const symS = 0.8 * ux;
  drawEngravedPaw(ctx, midX, Y(KP_SYMBOL_Y * KP_IH) + symS * 0.5, symS);

  const nameSize = Math.max(8, iw * 0.106);
  ctx.fillStyle = "#3A2110";
  ctx.font = `600 ${nameSize}px "EB Garamond", Georgia, serif`;
  ctx.fillText(petName || "Cody", midX, Y(KP_NAME_BASE * KP_IH));

  const subSize = Math.max(5, iw * 0.0454);
  ctx.font = `400 ${subSize}px "EB Garamond", Georgia, serif`;
  ctx.fillStyle = "rgba(58, 33, 16, 0.78)";
  ctx.fillText("Forever in our hearts · 2008–2025", midX, Y(KP_SUB_BASE * KP_IH));

  /* ---- collar on its brass slots ---------------------------------------- */
  const cw = iw * 0.5904;
  const chh = ih * KP_COLLAR_H;
  const cx0 = midX - cw / 2;
  const cy0 = iy + ih * KP_COLLAR_Y;
  ctx.save();
  ctx.fillStyle = "rgba(42, 24, 10, 0.4)";
  ctx.fillRect(cx0 - cw * 0.01, cy0 + chh * 0.18, cw * 1.02, chh);
  ctx.restore();
  if (assets.collarImg && assets.collarImg.complete && assets.collarImg.naturalWidth > 0) {
    ctx.drawImage(assets.collarImg, cx0, cy0, cw, chh);
  } else {
    ctx.fillStyle = "#6E4322";
    ctx.fillRect(cx0, cy0, cw, chh);
  }
  // Brass end slots the strap threads through.
  const slotW = Math.max(1.5, iw * 0.0259);
  const slotH = chh * 1.5;
  const slotY = cy0 - chh * 0.25;
  const slotGrad = (sx: number) => {
    const g = ctx.createLinearGradient(sx, slotY, sx + slotW, slotY);
    g.addColorStop(0, "#1A1009");
    g.addColorStop(0.5, "#38230F");
    g.addColorStop(1, "#1A1009");
    return g;
  };
  const lx = cx0 - slotW * 0.55;
  const rx = cx0 + cw - slotW * 0.45;
  ctx.fillStyle = slotGrad(lx);
  ctx.fillRect(lx, slotY, slotW, slotH);
  ctx.fillStyle = slotGrad(rx);
  ctx.fillRect(rx, slotY, slotW, slotH);

  ctx.restore();
}

export function drawBaseKeepsake(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  box: Rect,
  assets: WrapRenderAssets,
  petName: string
) {
  fillCoverImage(ctx, assets.paperImg, assets.paperColor, 0, 0, w, h);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, 0, w, h);
  drawKeepsakeFrameOnly(ctx, box, assets, petName);
}

/* -------------------------------------------------------------------------- */
/*  Physically-True 3D "Sheet Behind Frame" Folding Engine                    */
/*  - Pass 0: Dark studio workbench table                                     */
/*  - Pass 1: Cut paper sheet lying BEHIND the frame + lifting flaps (<90deg) */
/*  - Pass 2: Handcrafted keepsake frame resting on top of the sheet          */
/*  - Pass 3: Same wings crossing 90deg -> 180deg OVER the front of the frame */
/*  - Pass 4: Ribbons, twine, obi bands, wax seals & gift tags                */
/* -------------------------------------------------------------------------- */

function drawWorkbenchTable(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  g.addColorStop(0, "#232825");
  g.addColorStop(0.55, "#191D1B");
  g.addColorStop(1, "#101312");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle cutting-mat workshop grain lines so bare table is unmistakably distinct from paper
  ctx.save();
  ctx.strokeStyle = "rgba(237, 228, 214, 0.035)";
  ctx.lineWidth = 1;
  const step = 28;
  for (let gx = step; gx < w; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = step; gy < h; gy += step) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }
  ctx.restore();
}

interface HingedFlapSpec {
  hingeA: [number, number];
  hingeB: [number, number];
  /** Vertices of the flat paper wing lying on the table OUTSIDE the frame at fold = 0 */
  outerPts: [number, number][];
  /** 0 = flat on workbench behind frame, 0.5 = vertical at 90deg, 1 = flat folded over frame */
  fold: number;
  /** Optional custom fill overrides (e.g. inner tissue, vellum, kraft) */
  frontImg?: HTMLImageElement | null;
  frontFallback?: string;
  backFallback?: string;
  backTint?: string;
  frontTint?: string;
  alpha?: number;
  creaseColor?: string;
  border?: { color: string; width: number };
}

function projectHingedFlap(
  hingeA: [number, number],
  hingeB: [number, number],
  outerPts: [number, number][],
  fold: number,
  stageW: number,
  stageH: number
): {
  pts: [number, number][];
  maxZ: number;
  sinT: number;
  cosT: number;
  normal: [number, number];
} {
  const f = clamp01(fold);
  const theta = f * Math.PI;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  const hx = hingeB[0] - hingeA[0];
  const hy = hingeB[1] - hingeA[1];
  const hLen = Math.hypot(hx, hy) || 1;
  const tx = hx / hLen;
  const ty = hy / hLen;

  // Pick unit normal pointing toward the centroid of outerPts (the flat table side)
  let mx = 0;
  let my = 0;
  for (const [ox, oy] of outerPts) {
    mx += ox;
    my += oy;
  }
  mx /= Math.max(1, outerPts.length);
  my /= Math.max(1, outerPts.length);

  let nx = -ty;
  let ny = tx;
  const dotCheck = (mx - hingeA[0]) * nx + (my - hingeA[1]) * ny;
  if (dotCheck < 0) {
    nx = -nx;
    ny = -ny;
  }

  const camCx = stageW * 0.5;
  const camCy = stageH * 0.5;
  const camH = Math.max(stageW, stageH) * 1.35;
  let maxZ = 0;

  const projectPt = (px: number, py: number): [number, number] => {
    const vx = px - hingeA[0];
    const vy = py - hingeA[1];
    const u = vx * tx + vy * ty;
    const d = vx * nx + vy * ny;
    const dProj = d * cosT;
    const z = Math.max(0, d * sinT);
    if (z > maxZ) maxZ = z;
    const wx = hingeA[0] + u * tx + dProj * nx;
    const wy = hingeA[1] + u * ty + dProj * ny;
    const pScale = camH / Math.max(camH * 0.42, camH - z * 0.44);
    return [camCx + (wx - camCx) * pScale, camCy + (wy - camCy) * pScale];
  };

  // Build closed polygon: hingeA -> outerPts (projected) -> hingeB
  const pts: [number, number][] = [hingeA];
  for (const [ox, oy] of outerPts) {
    pts.push(projectPt(ox, oy));
  }
  pts.push(hingeB);

  return { pts, maxZ, sinT, cosT, normal: [nx, ny] };
}

function drawHingedFlap(
  ctx: CanvasRenderingContext2D,
  spec: HingedFlapSpec,
  phase: "behind" | "over",
  assets: WrapRenderAssets,
  stageW: number,
  stageH: number
) {
  const f = clamp01(spec.fold);
  const isBehind = f < 0.5;
  if (phase === "behind" && !isBehind) return;
  if (phase === "over" && isBehind) return;

  const { pts, maxZ, sinT, normal } = projectHingedFlap(
    spec.hingeA,
    spec.hingeB,
    spec.outerPts,
    f,
    stageW,
    stageH
  );

  // Skip razor-thin edge-on frame right at 90deg to avoid degenerate artifacts
  if (Math.abs(f - 0.5) < 0.008) return;

  const backBase =
    spec.backFallback ??
    (assets.paperDark ? "#D7CCB9" : "#E8DEC9");
  const frontBase = spec.frontFallback ?? assets.paperColor;
  const frontImg = spec.frontImg !== undefined ? spec.frontImg : assets.paperImg;
  const alpha = spec.alpha ?? 1;

  if (phase === "behind") {
    // Paper lying on the workbench behind the frame OR lifting upward off the bench!
    // Shows the raw inner backing of the wrapping sheet (paper is laid print-side down).
    const lift = sinT;
    const shadowBlur = 4 + lift * 16;
    const shadowDx = 2 + normal[0] * lift * 6 + lift * 4;
    const shadowDy = 3 + normal[1] * lift * 6 + lift * 8;
    const shadowAlpha = (0.34 + lift * 0.28) * alpha;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = `rgba(0, 0, 0, ${shadowAlpha.toFixed(3)})`;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetX = shadowDx;
    ctx.shadowOffsetY = shadowDy;

    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = backBase;
    ctx.fill();

    // Remove shadow before inner grain & lighting
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.clip();

    // Very faint bleed-through texture of the paper stock so the back feels tactile, not plastic
    if (frontImg && frontImg.complete && frontImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.12 * alpha;
      const sc = Math.max(stageW / frontImg.naturalWidth, stageH / frontImg.naturalHeight);
      const dw = frontImg.naturalWidth * sc;
      const dh = frontImg.naturalHeight * sc;
      ctx.drawImage(frontImg, (stageW - dw) / 2, (stageH - dh) / 2, dw, dh);
      ctx.restore();
    }

    if (spec.backTint) {
      ctx.fillStyle = spec.backTint;
      ctx.fillRect(0, 0, stageW, stageH);
    }

    // Directional shade as the wing tilts up toward the studio light
    const lightAmt = lift * 0.16;
    if (lightAmt > 0.005) {
      ctx.fillStyle = `rgba(255, 248, 234, ${lightAmt.toFixed(3)})`;
      ctx.fillRect(0, 0, stageW, stageH);
    }

    // Crisp raw paper cut edge
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.strokeStyle = spec.border?.color ?? "rgba(255, 246, 228, 0.28)";
    ctx.lineWidth = spec.border?.width ?? 1;
    ctx.stroke();

    // Faint fold score line along the frame hinge when flat
    if (f < 0.12) {
      ctx.beginPath();
      ctx.moveTo(spec.hingeA[0], spec.hingeA[1]);
      ctx.lineTo(spec.hingeB[0], spec.hingeB[1]);
      ctx.strokeStyle = "rgba(40, 30, 18, 0.16)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // Paper has crossed 90deg and is now FOLDING OVER the front of the keepsake frame!
    // Shows the rich printed outer wrapping paper + moving shadow onto the frame!
    const lift = sinT;
    const shadowBlur = 4 + lift * 18;
    const shadowDx = -normal[0] * (3 + lift * 10);
    const shadowDy = 2 - normal[1] * (2 + lift * 10) + lift * 6;
    const shadowAlpha = (0.36 + lift * 0.34) * alpha;

    drawPolyPaper(ctx, pts, frontImg, frontBase, stageW, stageH, {
      alpha,
      tint: spec.frontTint,
      shade: lift * 0.16,
      edgeGlow: 0.24 + lift * 0.18,
      shadow: { dx: shadowDx, dy: shadowDy, blur: shadowBlur, alpha: shadowAlpha },
      border: spec.border,
    });

    // Overhead specular sheen sweeping across the angled paper plane as it lays down
    if (lift > 0.04) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.clip();
      const grad = ctx.createLinearGradient(
        spec.hingeA[0],
        spec.hingeA[1],
        spec.hingeA[0] - normal[0] * Math.max(30, maxZ * 1.4),
        spec.hingeA[1] - normal[1] * Math.max(30, maxZ * 1.4)
      );
      grad.addColorStop(0, `rgba(0, 0, 0, ${(lift * 0.26).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(255, 246, 224, ${(lift * 0.18).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0.06)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, stageW, stageH);
      ctx.restore();
    }

    // Crisp folded paper crease highlight along the hinge edge
    ctx.save();
    ctx.globalAlpha = alpha * Math.min(1, (f - 0.5) * 3.5);
    ctx.beginPath();
    ctx.moveTo(spec.hingeA[0], spec.hingeA[1]);
    ctx.lineTo(spec.hingeB[0], spec.hingeB[1]);
    ctx.strokeStyle = spec.creaseColor ?? "rgba(240, 224, 192, 0.36)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
}

function drawSheetCenterBacking(
  ctx: CanvasRenderingContext2D,
  box: Rect,
  backColor: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = backColor;
  ctx.fillRect(box.x - 1, box.y - 1, box.w + 2, box.h + 2);
  ctx.restore();
}

function renderTrueSheetStyle(
  ctx: CanvasRenderingContext2D,
  styleId: WrapStyleId,
  w: number,
  h: number,
  box: Rect,
  p: number,
  assets: WrapRenderAssets,
  petName: string
) {
  drawWorkbenchTable(ctx, w, h);

  const { x, y, w: bw, h: bh } = box;
  const cx = x + bw / 2;
  const cy = y + bh / 2;
  const backCol = assets.paperDark ? "#D7CCB9" : "#EAE0CE";

  // Helper to run exact 2-pass physical layering:
  // Pass 1: flat & lifting flaps behind frame -> Pass 2: keepsake frame -> Pass 3: folded flaps over frame
  const runFlaps = (
    flaps: HingedFlapSpec[],
    centerColor = backCol,
    centerAlpha = 1,
    extraBehind?: () => void
  ) => {
    drawSheetCenterBacking(ctx, box, centerColor, centerAlpha);
    if (extraBehind) extraBehind();
    // Draw still-behind flaps in reverse order so bottom-most sheet layers sit cleanly
    for (let i = flaps.length - 1; i >= 0; i--) {
      drawHingedFlap(ctx, flaps[i], "behind", assets, w, h);
    }
    // Frame sits physically ON TOP of the unfolded sheet
    drawKeepsakeFrameOnly(ctx, box, assets, petName);
    // Folded flaps cross 90deg and land ON TOP of the frame in fold order!
    for (let i = 0; i < flaps.length; i++) {
      drawHingedFlap(ctx, flaps[i], "over", assets, w, h);
    }
  };

  switch (styleId) {
    case "sheet-classic-hospital": {
      const fL = easeInOut(seg(p, 0.0, 0.28));
      const fR = easeInOut(seg(p, 0.16, 0.44));
      const fT = easeInOut(seg(p, 0.4, 0.64));
      const fB = easeInOut(seg(p, 0.52, 0.76));
      const rib = easeOut(seg(p, 0.75, 0.9));
      const seal = seg(p, 0.87, 1.0);

      const sideW = bw * 0.56;
      const endH = bh * 0.46;
      const miter = bw * 0.16;

      // Corner miter triangles taper smoothly as the top/bottom ends fold up
      const tInset = miter * clamp01((fT - 0.15) / 0.5);
      const bInset = miter * clamp01((fB - 0.15) / 0.5);

      const flaps: HingedFlapSpec[] = [
        {
          hingeA: [x, y],
          hingeB: [x, y + bh],
          outerPts: [
            [x - sideW, y],
            [x - sideW, y + bh],
          ],
          fold: fL,
        },
        {
          hingeA: [x + bw, y],
          hingeB: [x + bw, y + bh],
          outerPts: [
            [x + bw + sideW, y],
            [x + bw + sideW, y + bh],
          ],
          fold: fR,
        },
        {
          hingeA: [x, y],
          hingeB: [x + bw, y],
          outerPts: [
            [x + tInset, y - endH],
            [x + bw - tInset, y - endH],
          ],
          fold: fT,
        },
        {
          hingeA: [x, y + bh],
          hingeB: [x + bw, y + bh],
          outerPts: [
            [x + bInset, y + bh + endH],
            [x + bw - bInset, y + bh + endH],
          ],
          fold: fB,
        },
      ];

      runFlaps(flaps);

      if (rib > 0) {
        const rw = Math.max(9, bw * 0.085);
        drawRibbonBand(ctx, cx - rw / 2, y, rw, bh * rib, "#C8A054", "#F0D594", "#7D5B1E", false);
        drawRibbonBand(ctx, x, cy - rw / 2, bw * rib, rw, "#C8A054", "#F0D594", "#7D5B1E", true);
      }
      drawWaxPawSeal(ctx, cx, cy, Math.max(13, bw * 0.12), seal);
      break;
    }

    case "sheet-diagonal-diamond": {
      const fBot = easeInOut(seg(p, 0.0, 0.28));
      const fL = easeInOut(seg(p, 0.2, 0.48));
      const fR = easeInOut(seg(p, 0.36, 0.64));
      const fTop = easeInOut(seg(p, 0.56, 0.84));
      const seal = seg(p, 0.82, 1.0);

      // 4 protruding triangular diamond points extending past all 4 frame edges!
      const tipB: [number, number] = [cx, y + bh + bh * 0.56];
      const tipL: [number, number] = [x - bw * 0.64, cy];
      const tipR: [number, number] = [x + bw + bw * 0.64, cy];
      const tipT: [number, number] = [cx, y - bh * 0.56];

      const flaps: HingedFlapSpec[] = [
        { hingeA: [x, y + bh], hingeB: [x + bw, y + bh], outerPts: [tipB], fold: fBot },
        { hingeA: [x, y], hingeB: [x, y + bh], outerPts: [tipL], fold: fL },
        { hingeA: [x + bw, y], hingeB: [x + bw, y + bh], outerPts: [tipR], fold: fR },
        { hingeA: [x, y], hingeB: [x + bw, y], outerPts: [tipT], fold: fTop },
      ];

      runFlaps(flaps);
      drawWaxPawSeal(ctx, cx, cy + bh * 0.05, Math.max(13, bw * 0.12), seal);
      break;
    }

    case "sheet-japanese-naname": {
      const f1 = easeInOut(seg(p, 0.0, 0.24));
      const f2 = easeInOut(seg(p, 0.18, 0.44));
      const f3 = easeInOut(seg(p, 0.38, 0.64));
      const f4 = easeInOut(seg(p, 0.56, 0.82));
      const obi = easeOut(seg(p, 0.8, 0.96));
      const tag = seg(p, 0.88, 1.0);

      // Asymmetric rotated sheet behind the frame (Japanese department-store diagonal layout)
      const flaps: HingedFlapSpec[] = [
        // Bottom-right diagonal corner lifts first
        {
          hingeA: [x + bw * 0.12, y + bh],
          hingeB: [x + bw, y + bh * 0.25],
          outerPts: [[x + bw + bw * 0.46, y + bh + bh * 0.36]],
          fold: f1,
        },
        // Left wide wing lifts and sweeps diagonally across
        {
          hingeA: [x, y],
          hingeB: [x, y + bh],
          outerPts: [
            [x - bw * 0.62, y - bh * 0.12],
            [x - bw * 0.52, y + bh + bh * 0.12],
          ],
          fold: f2,
        },
        // Top-left diagonal corner lifts
        {
          hingeA: [x, y + bh * 0.62],
          hingeB: [x + bw * 0.85, y],
          outerPts: [[x - bw * 0.32, y - bh * 0.44]],
          fold: f3,
        },
        // Final top-right diagonal fold closes with zero tape
        {
          hingeA: [x + bw * 0.22, y],
          hingeB: [x + bw, y + bh * 0.88],
          outerPts: [[x + bw + bw * 0.56, y - bh * 0.36]],
          fold: f4,
        },
      ];

      runFlaps(flaps);

      if (obi > 0) {
        const bandH = bh * 0.22;
        const bandY = cy - bandH / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 1, bandY, (bw + 2) * obi, bandH);
        ctx.clip();
        drawRibbonBand(ctx, x - 1, bandY, bw + 2, bandH, "#B8924A", "#E6C782", "#7C5E24", true);
        if (obi > 0.65) {
          ctx.fillStyle = "rgba(31, 35, 33, 0.82)";
          ctx.textAlign = "center";
          ctx.font = `800 ${Math.max(8, Math.round(bw * 0.068))}px sans-serif`;
          ctx.fillText("LASTING PAWS · ATELIER", cx, cy + 3);
        }
        ctx.restore();
      }
      drawGiftTag(ctx, cx + bw * 0.08, cy + bh * 0.18, petName, tag, -0.14, 0.88);
      break;
    }

    case "sheet-furoshiki-cloth": {
      const fBot = easeInOut(seg(p, 0.0, 0.3));
      const fTop = easeInOut(seg(p, 0.18, 0.48));
      const fL = easeInOut(seg(p, 0.42, 0.76));
      const fR = easeInOut(seg(p, 0.46, 0.8));
      const knot = seg(p, 0.76, 1.0);

      const linenFront = "#EDE3D2";
      const linenBack = "#E0D4BF";

      const flaps: HingedFlapSpec[] = [
        {
          hingeA: [x, y + bh],
          hingeB: [x + bw, y + bh],
          outerPts: [
            [x + bw * 0.12, y + bh + bh * 0.42],
            [cx, y + bh + bh * 0.56],
            [x + bw * 0.88, y + bh + bh * 0.42],
          ],
          fold: fBot,
          frontImg: null,
          frontFallback: linenFront,
          backFallback: linenBack,
          border: { color: "rgba(184, 146, 74, 0.38)", width: 1.2 },
        },
        {
          hingeA: [x, y],
          hingeB: [x + bw, y],
          outerPts: [
            [x + bw * 0.12, y - bh * 0.42],
            [cx, y - bh * 0.56],
            [x + bw * 0.88, y - bh * 0.42],
          ],
          fold: fTop,
          frontImg: null,
          frontFallback: linenFront,
          backFallback: linenBack,
          border: { color: "rgba(184, 146, 74, 0.38)", width: 1.2 },
        },
        {
          hingeA: [x, y],
          hingeB: [x, y + bh],
          outerPts: [
            [x - bw * 0.5, y + bh * 0.18],
            [x - bw * 0.66, cy],
            [x - bw * 0.5, y + bh * 0.82],
          ],
          fold: fL,
          frontImg: null,
          frontFallback: "#F3EBDC",
          backFallback: linenBack,
          border: { color: "rgba(184, 146, 74, 0.38)", width: 1.2 },
        },
        {
          hingeA: [x + bw, y],
          hingeB: [x + bw, y + bh],
          outerPts: [
            [x + bw + bw * 0.5, y + bh * 0.18],
            [x + bw + bw * 0.66, cy],
            [x + bw + bw * 0.5, y + bh * 0.82],
          ],
          fold: fR,
          frontImg: null,
          frontFallback: "#F3EBDC",
          backFallback: linenBack,
          border: { color: "rgba(184, 146, 74, 0.38)", width: 1.2 },
        },
      ];

      runFlaps(flaps, linenBack);

      // Sculptural linen double-knot bow at center
      if (knot > 0.01) {
        const sc = easeBack(knot);
        const kr = Math.max(14, bw * 0.13);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);
        ctx.shadowColor = "rgba(0,0,0,0.42)";
        ctx.shadowBlur = 9;
        ctx.shadowOffsetY = 3;

        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(dir * kr * 1.15, -kr * 0.95, dir * kr * 1.9, -kr * 0.18);
          ctx.quadraticCurveTo(dir * kr * 1.25, kr * 0.42, 0, kr * 0.12);
          ctx.closePath();
          ctx.fillStyle = "#F5EFE3";
          ctx.fill();
          ctx.strokeStyle = "rgba(120, 102, 74, 0.42)";
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(dir * kr * 0.85, kr * 0.9, dir * kr * 1.45, kr * 1.28);
          ctx.quadraticCurveTo(dir * kr * 0.65, kr * 1.15, 0, kr * 0.26);
          ctx.closePath();
          ctx.fillStyle = "#E4D7C0";
          ctx.fill();
        }
        ctx.beginPath();
        ctx.ellipse(0, 0, kr * 0.46, kr * 0.36, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#EDE2CE";
        ctx.fill();
        ctx.strokeStyle = "rgba(110, 92, 66, 0.45)";
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case "sheet-butcher-parcel": {
      const fL = easeInOut(seg(p, 0.0, 0.28));
      const fR = easeInOut(seg(p, 0.15, 0.43));
      const fT = easeInOut(seg(p, 0.38, 0.6));
      const fB = easeInOut(seg(p, 0.48, 0.7));
      const tape = easeOut(seg(p, 0.68, 0.82));
      const twine = easeOut(seg(p, 0.76, 0.92));
      const stamp = seg(p, 0.88, 1.0);

      const kraftFront = "#B58D5E";
      const kraftBack = "#C6A378";
      const sideW = bw * 0.57;
      const endH = bh * 0.45;

      const flaps: HingedFlapSpec[] = [
        {
          hingeA: [x, y],
          hingeB: [x, y + bh],
          outerPts: [[x - sideW, y], [x - sideW, y + bh]],
          fold: fL,
          frontFallback: kraftFront,
          backFallback: kraftBack,
          frontTint: "rgba(181, 141, 94, 0.56)",
        },
        {
          hingeA: [x + bw, y],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw + sideW, y], [x + bw + sideW, y + bh]],
          fold: fR,
          frontFallback: kraftFront,
          backFallback: kraftBack,
          frontTint: "rgba(181, 141, 94, 0.56)",
        },
        {
          hingeA: [x, y],
          hingeB: [x + bw, y],
          outerPts: [[x + bw * 0.18, y - endH], [x + bw * 0.82, y - endH]],
          fold: fT,
          frontFallback: kraftFront,
          backFallback: kraftBack,
          frontTint: "rgba(181, 141, 94, 0.58)",
        },
        {
          hingeA: [x, y + bh],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw * 0.18, y + bh + endH], [x + bw * 0.82, y + bh + endH]],
          fold: fB,
          frontFallback: kraftFront,
          backFallback: kraftBack,
          frontTint: "rgba(181, 141, 94, 0.58)",
        },
      ];

      runFlaps(flaps, kraftBack);

      if (tape > 0) {
        ctx.save();
        ctx.fillStyle = "rgba(130, 96, 56, 0.76)";
        const tw = bw * 0.13;
        ctx.fillRect(cx - tw / 2, y + 3, tw, (bh - 6) * tape);
        ctx.restore();
      }
      if (twine > 0) {
        ctx.save();
        ctx.strokeStyle = "#F0E5D2";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(cx - 5, y);
        ctx.lineTo(cx - 5, y + bh * twine);
        ctx.moveTo(cx + 5, y);
        ctx.lineTo(cx + 5, y + bh * twine);
        ctx.moveTo(x, cy);
        ctx.lineTo(x + bw * twine, cy);
        ctx.stroke();
        ctx.restore();
      }
      if (stamp > 0) {
        ctx.save();
        ctx.translate(x + bw * 0.72, y + bh * 0.78);
        ctx.rotate(-0.18);
        ctx.scale(0.65 + 0.35 * easeBack(stamp), 0.65 + 0.35 * easeBack(stamp));
        ctx.globalAlpha = clamp01(stamp * 1.8) * 0.85;
        ctx.strokeStyle = "#7D2C22";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-28, -13, 56, 26);
        ctx.fillStyle = "#7D2C22";
        ctx.textAlign = "center";
        ctx.font = "900 7px sans-serif";
        ctx.fillText("LASTING PAWS", 0, -2);
        ctx.font = "700 6px sans-serif";
        ctx.fillText("SCHAUMBURG, IL", 0, 8);
        ctx.restore();
      }
      break;
    }

    case "sheet-origami-pinwheel": {
      const f1 = easeInOut(seg(p, 0.0, 0.28));
      const f2 = easeInOut(seg(p, 0.18, 0.46));
      const f3 = easeInOut(seg(p, 0.36, 0.64));
      const f4 = easeInOut(seg(p, 0.54, 0.82));
      const seal = seg(p, 0.8, 1.0);

      // 4 equal geometric pinwheel blades protruding beyond all 4 sides!
      const flaps: HingedFlapSpec[] = [
        {
          hingeA: [x, y],
          hingeB: [x, y + bh],
          outerPts: [
            [x - bw * 0.56, y + bh * 0.08],
            [x - bw * 0.56, y + bh * 0.92],
          ],
          fold: f1,
        },
        {
          hingeA: [x, y],
          hingeB: [x + bw, y],
          outerPts: [
            [x + bw * 0.08, y - bh * 0.54],
            [x + bw * 0.92, y - bh * 0.54],
          ],
          fold: f2,
        },
        {
          hingeA: [x + bw, y],
          hingeB: [x + bw, y + bh],
          outerPts: [
            [x + bw + bw * 0.56, y + bh * 0.08],
            [x + bw + bw * 0.56, y + bh * 0.92],
          ],
          fold: f3,
        },
        {
          hingeA: [x, y + bh],
          hingeB: [x + bw, y + bh],
          outerPts: [
            [x + bw * 0.08, y + bh + bh * 0.54],
            [x + bw * 0.92, y + bh + bh * 0.54],
          ],
          fold: f4,
        },
      ];

      runFlaps(flaps);
      drawWaxPawSeal(ctx, cx, cy, Math.max(13, bw * 0.12), seal);
      break;
    }

    case "sheet-double-tissue": {
      // Layer 1 (inner cream tissue): lifts & folds first (0 -> 0.42)
      const tL = easeInOut(seg(p, 0.0, 0.24));
      const tR = easeInOut(seg(p, 0.1, 0.34));
      const tTB = easeInOut(seg(p, 0.22, 0.42));
      // Layer 2 (outer dark wrapping sheet underneath tissue!): lifts & folds second (0.4 -> 0.84)
      const oL = easeInOut(seg(p, 0.4, 0.64));
      const oR = easeInOut(seg(p, 0.5, 0.74));
      const oT = easeInOut(seg(p, 0.62, 0.82));
      const oB = easeInOut(seg(p, 0.68, 0.86));
      const bow = seg(p, 0.82, 0.96);
      const tag = seg(p, 0.88, 1.0);

      const tissueW = bw * 0.52;
      const tissueH = bh * 0.38;
      const outerW = bw * 0.64;
      const outerH = bh * 0.48;

      const tissueFlaps: HingedFlapSpec[] = [
        {
          hingeA: [x, y],
          hingeB: [x, y + bh],
          outerPts: [[x - tissueW, y + 3], [x - tissueW, y + bh - 3]],
          fold: tL,
          frontImg: null,
          frontFallback: "#F4ECDC",
          backFallback: "#EBE1CE",
          alpha: 0.94,
        },
        {
          hingeA: [x + bw, y],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw + tissueW, y + 3], [x + bw + tissueW, y + bh - 3]],
          fold: tR,
          frontImg: null,
          frontFallback: "#F4ECDC",
          backFallback: "#EBE1CE",
          alpha: 0.94,
        },
        {
          hingeA: [x, y],
          hingeB: [x + bw, y],
          outerPts: [[x + bw * 0.1, y - tissueH], [x + bw * 0.9, y - tissueH]],
          fold: tTB,
          frontImg: null,
          frontFallback: "#F7F1E4",
          backFallback: "#EBE1CE",
          alpha: 0.94,
        },
        {
          hingeA: [x, y + bh],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw * 0.1, y + bh + tissueH], [x + bw * 0.9, y + bh + tissueH]],
          fold: tTB,
          frontImg: null,
          frontFallback: "#F7F1E4",
          backFallback: "#EBE1CE",
          alpha: 0.94,
        },
      ];

      const outerFlaps: HingedFlapSpec[] = [
        {
          hingeA: [x - 2, y - 2],
          hingeB: [x - 2, y + bh + 2],
          outerPts: [[x - outerW, y - 2], [x - outerW, y + bh + 2]],
          fold: oL,
        },
        {
          hingeA: [x + bw + 2, y - 2],
          hingeB: [x + bw + 2, y + bh + 2],
          outerPts: [[x + bw + outerW, y - 2], [x + bw + outerW, y + bh + 2]],
          fold: oR,
        },
        {
          hingeA: [x - 2, y - 2],
          hingeB: [x + bw + 2, y - 2],
          outerPts: [[x + bw * 0.16, y - outerH], [x + bw * 0.84, y - outerH]],
          fold: oT,
        },
        {
          hingeA: [x - 2, y + bh + 2],
          hingeB: [x + bw + 2, y + bh + 2],
          outerPts: [[x + bw * 0.16, y + bh + outerH], [x + bw * 0.84, y + bh + outerH]],
          fold: oB,
        },
      ];

      // Pass 1: Outer sheet behind -> Inner cream tissue behind -> Frame -> Inner tissue over -> Outer sheet over!
      drawSheetCenterBacking(ctx, box, backCol);
      for (const fl of outerFlaps) drawHingedFlap(ctx, fl, "behind", assets, w, h);
      for (const fl of tissueFlaps) drawHingedFlap(ctx, fl, "behind", assets, w, h);
      drawKeepsakeFrameOnly(ctx, box, assets, petName);
      for (const fl of tissueFlaps) drawHingedFlap(ctx, fl, "over", assets, w, h);
      for (const fl of outerFlaps) drawHingedFlap(ctx, fl, "over", assets, w, h);

      drawSatinBow(ctx, cx, cy, Math.max(15, bw * 0.14), bow);
      drawGiftTag(ctx, cx + bw * 0.08, cy + bh * 0.16, petName, tag, -0.15, 0.88);
      break;
    }

    case "sheet-vellum-overwrap": {
      const fL = easeInOut(seg(p, 0.0, 0.3));
      const fR = easeInOut(seg(p, 0.16, 0.46));
      const fB = easeInOut(seg(p, 0.36, 0.64));
      const fT = easeInOut(seg(p, 0.54, 0.84));
      const seal = seg(p, 0.82, 1.0);

      const vellumFill = "#EDE7DA";
      const sideW = bw * 0.54;

      const flaps: HingedFlapSpec[] = [
        {
          hingeA: [x, y],
          hingeB: [x, y + bh],
          outerPts: [[x - sideW, y], [x - sideW, y + bh]],
          fold: fL,
          frontImg: null,
          frontFallback: vellumFill,
          backFallback: "#DDD6C8",
          alpha: 0.62,
          border: { color: "rgba(255, 252, 244, 0.55)", width: 1.1 },
        },
        {
          hingeA: [x + bw, y],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw + sideW, y], [x + bw + sideW, y + bh]],
          fold: fR,
          frontImg: null,
          frontFallback: vellumFill,
          backFallback: "#DDD6C8",
          alpha: 0.62,
          border: { color: "rgba(255, 252, 244, 0.55)", width: 1.1 },
        },
        {
          hingeA: [x, y + bh],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw * 0.1, y + bh + bh * 0.44], [x + bw * 0.9, y + bh + bh * 0.44]],
          fold: fB,
          frontImg: null,
          frontFallback: "#F3EEE4",
          backFallback: "#DDD6C8",
          alpha: 0.68,
          border: { color: "rgba(255, 252, 244, 0.55)", width: 1.1 },
        },
        // Signature V-cut envelope top flap lifting from behind the top edge
        {
          hingeA: [x, y],
          hingeB: [x + bw, y],
          outerPts: [[cx, y - bh * 0.54]],
          fold: fT,
          frontImg: null,
          frontFallback: "#F6F2E9",
          backFallback: "#DDD6C8",
          alpha: 0.78,
          border: { color: "rgba(255, 252, 244, 0.65)", width: 1.2 },
        },
      ];

      runFlaps(flaps, "#DDD6C8", 0.55);
      drawWaxPawSeal(ctx, cx, y + bh * 0.54, Math.max(13, bw * 0.115), seal);
      break;
    }

    case "sheet-gatefold-envelope": {
      const fT = easeInOut(seg(p, 0.0, 0.3));
      const fB = easeInOut(seg(p, 0.04, 0.34));
      const fDoors = easeInOut(seg(p, 0.3, 0.74));
      const band = easeOut(seg(p, 0.72, 0.94));
      const seal = seg(p, 0.88, 1.0);

      const flaps: HingedFlapSpec[] = [
        // Top & bottom dust tabs lift first
        {
          hingeA: [x, y],
          hingeB: [x + bw, y],
          outerPts: [[x + bw * 0.14, y - bh * 0.3], [x + bw * 0.86, y - bh * 0.3]],
          fold: fT,
        },
        {
          hingeA: [x, y + bh],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw * 0.14, y + bh + bh * 0.3], [x + bw * 0.86, y + bh + bh * 0.3]],
          fold: fB,
        },
        // Symmetrical left & right wide doors lift simultaneously off the workbench!
        {
          hingeA: [x, y],
          hingeB: [x, y + bh],
          outerPts: [[x - bw * 0.505, y], [x - bw * 0.505, y + bh]],
          fold: fDoors,
        },
        {
          hingeA: [x + bw, y],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw + bw * 0.505, y], [x + bw + bw * 0.505, y + bh]],
          fold: fDoors,
        },
      ];

      runFlaps(flaps);

      if (band > 0) {
        const bandH = bh * 0.2;
        const bx = x - bw * (1 - band);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 2, cy - bandH / 2 - 4, bw + 4, bandH + 8);
        ctx.clip();
        drawRibbonBand(ctx, bx, cy - bandH / 2, bw, bandH, "#B8924A", "#E6C782", "#7C5E24", true);
        ctx.restore();
      }
      drawWaxPawSeal(ctx, cx, cy, Math.max(12, bw * 0.11), seal, "#1F2321", "#0D0F0E");
      break;
    }

    case "sheet-botanical-apotheke": {
      const fL = easeInOut(seg(p, 0.0, 0.28));
      const fR = easeInOut(seg(p, 0.16, 0.44));
      const fT = easeInOut(seg(p, 0.4, 0.62));
      const fB = easeInOut(seg(p, 0.5, 0.72));
      const twine = easeOut(seg(p, 0.7, 0.86));
      const sprig = seg(p, 0.8, 0.96);
      const tag = seg(p, 0.86, 1.0);

      const linFront = "#CFC2AA";
      const linBack = "#DDD2BE";

      const flaps: HingedFlapSpec[] = [
        // Off-center left wing creates a deep editorial overlap pocket
        {
          hingeA: [x, y],
          hingeB: [x, y + bh],
          outerPts: [[x - bw * 0.68, y], [x - bw * 0.68, y + bh]],
          fold: fL,
          frontFallback: linFront,
          backFallback: linBack,
          frontTint: "rgba(214, 200, 174, 0.45)",
        },
        {
          hingeA: [x + bw, y],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw + bw * 0.44, y], [x + bw + bw * 0.44, y + bh]],
          fold: fR,
          frontFallback: linFront,
          backFallback: linBack,
          frontTint: "rgba(214, 200, 174, 0.48)",
        },
        {
          hingeA: [x, y],
          hingeB: [x + bw, y],
          outerPts: [[x + bw * 0.14, y - bh * 0.4], [x + bw * 0.86, y - bh * 0.4]],
          fold: fT,
          frontFallback: linFront,
          backFallback: linBack,
          frontTint: "rgba(214, 200, 174, 0.48)",
        },
        {
          hingeA: [x, y + bh],
          hingeB: [x + bw, y + bh],
          outerPts: [[x + bw * 0.14, y + bh + bh * 0.4], [x + bw * 0.86, y + bh + bh * 0.4]],
          fold: fB,
          frontFallback: linFront,
          backFallback: linBack,
          frontTint: "rgba(214, 200, 174, 0.48)",
        },
      ];

      runFlaps(flaps, linBack);

      if (twine > 0) {
        ctx.save();
        ctx.strokeStyle = "#8C6F47";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x - 1, cy - 4);
        ctx.lineTo(x + (bw + 2) * twine, cy - 4);
        ctx.moveTo(x - 1, cy + 4);
        ctx.lineTo(x + (bw + 2) * twine, cy + 4);
        ctx.stroke();
        ctx.restore();
      }
      drawEucalyptusSprig(ctx, cx - bw * 0.04, cy, bw * 0.56, sprig);
      drawGiftTag(ctx, cx + bw * 0.04, cy + bh * 0.12, petName, tag, -0.1, 0.86);
      break;
    }
  }
}

function drawScotchTapeStrip(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  thick: number,
  progress: number,
  angle = 0
) {
  if (progress <= 0.01) return;
  const e = easeOut(progress);
  const curLen = len * e;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.globalAlpha = clamp01(progress * 2.2);

  // Subtle adhesive contact darkening beneath tape
  ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
  ctx.fillRect(-len / 2, -thick / 2 + 1, curLen, thick);

  // Cloudy frosted matte scotch tape body (just like Photo 2)
  const g = ctx.createLinearGradient(0, -thick / 2, 0, thick / 2);
  g.addColorStop(0, "rgba(246, 244, 238, 0.34)");
  g.addColorStop(0.22, "rgba(232, 230, 224, 0.22)");
  g.addColorStop(0.78, "rgba(222, 220, 214, 0.18)");
  g.addColorStop(1, "rgba(255, 255, 255, 0.28)");
  ctx.fillStyle = g;
  ctx.fillRect(-len / 2, -thick / 2, curLen, thick);

  // Faint diagonal specular catch across the matte film
  const sheen = ctx.createLinearGradient(-len / 2, -thick / 2, -len / 2 + curLen, thick / 2);
  sheen.addColorStop(0, "rgba(255,255,255,0.02)");
  sheen.addColorStop(0.42, "rgba(255,255,255,0.16)");
  sheen.addColorStop(0.65, "rgba(255,255,255,0.03)");
  sheen.addColorStop(1, "rgba(255,255,255,0.08)");
  ctx.fillStyle = sheen;
  ctx.fillRect(-len / 2, -thick / 2, curLen, thick);

  // Crisp top & bottom tape borders + faint jagged cut ends
  ctx.strokeStyle = "rgba(255, 252, 245, 0.26)";
  ctx.lineWidth = 0.75;
  ctx.strokeRect(-len / 2 + 0.4, -thick / 2 + 0.4, Math.max(1, curLen - 0.8), thick - 0.8);
  ctx.restore();
}

function drawRefWoodBench(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  assets: WrapRenderAssets
) {
  fillCoverImage(ctx, assets.benchImg ?? null, "#6B5038", 0, 0, w, h);
  // Gentle studio overhead vignette matching the warm left-to-right light of the reference photos
  const vg = ctx.createRadialGradient(w * 0.42, h * 0.45, Math.min(w, h) * 0.12, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vg.addColorStop(0, "rgba(255, 244, 224, 0.05)");
  vg.addColorStop(0.6, "rgba(0, 0, 0, 0.06)");
  vg.addColorStop(1, "rgba(18, 11, 5, 0.34)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawRefDoubleSidedFlap(
  ctx: CanvasRenderingContext2D,
  spec: HingedFlapSpec & { creaseShade?: "light" | "dark" | "none" },
  phase: "behind" | "over",
  assets: WrapRenderAssets,
  stageW: number,
  stageH: number
) {
  const f = clamp01(spec.fold);
  const isBehind = f < 0.5;
  if (phase === "behind" && !isBehind) return;
  if (phase === "over" && isBehind) return;
  if (Math.abs(f - 0.5) < 0.008) return;

  const { pts, maxZ, sinT, normal } = projectHingedFlap(
    spec.hingeA,
    spec.hingeB,
    spec.outerPts,
    f,
    stageW,
    stageH
  );

  const img = spec.frontImg !== undefined ? spec.frontImg : assets.paperImg;
  const baseCol = spec.frontFallback ?? assets.paperColor;
  const lift = sinT;

  if (phase === "behind") {
    // Paper sheet resting on the rustic wooden bench OR lifting off the wood planks!
    // Soft matte paper lighting — gentle warm directional lift, zero harsh white streaks
    const shadowBlur = 6 + lift * 16;
    const shadowDx = 4 + normal[0] * lift * 5 + lift * 5;
    const shadowDy = 5 + normal[1] * lift * 5 + lift * 8;
    const shadowAlpha = 0.34 + lift * 0.24;

    drawPolyPaper(ctx, pts, img, baseCol, stageW, stageH, {
      shade: spec.creaseShade === "dark" ? 0.09 : spec.creaseShade === "light" ? 0.01 : 0.04,
      edgeGlow: 0.05 + lift * 0.08,
      shadow: { dx: shadowDx, dy: shadowDy, blur: shadowBlur, alpha: shadowAlpha },
    });

    // Subtle soft valley-crease falloff near the frame hinge (matte cotton paper, no plastic shine)
    ctx.save();
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.clip();

    const grad = ctx.createLinearGradient(
      spec.hingeA[0],
      spec.hingeA[1],
      spec.hingeA[0] + normal[0] * Math.max(45, maxZ * 1.4 + 65),
      spec.hingeA[1] + normal[1] * Math.max(45, maxZ * 1.4 + 65)
    );
    if (spec.creaseShade === "light") {
      grad.addColorStop(0, `rgba(255, 246, 226, ${(0.045 + lift * 0.07).toFixed(3)})`);
      grad.addColorStop(0.5, "rgba(0, 0, 0, 0)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0.05)");
    } else {
      grad.addColorStop(0, `rgba(0, 0, 0, ${(0.11 - lift * 0.04).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(255, 246, 226, ${(lift * 0.06).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0.05)");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, stageW, stageH);
    ctx.restore();
  } else {
    // Paper folding OVER the keepsake frame into the exact Photo 2 trapezoid envelope!
    const shadowBlur = 4 + lift * 16;
    const shadowDx = 2 - normal[0] * (2 + lift * 8);
    const shadowDy = 3 - normal[1] * (2 + lift * 8) + lift * 6;
    const shadowAlpha = 0.4 + lift * 0.28;

    drawPolyPaper(ctx, pts, img, baseCol, stageW, stageH, {
      shade: lift * 0.09,
      edgeGlow: 0.08 + lift * 0.08,
      shadow: { dx: shadowDx, dy: shadowDy, blur: shadowBlur, alpha: shadowAlpha },
    });

    // Soft matte Lambertian paper shading across the angled flap
    ctx.save();
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.clip();
    const grad = ctx.createLinearGradient(
      spec.hingeA[0],
      spec.hingeA[1],
      spec.hingeA[0] - normal[0] * Math.max(45, maxZ * 1.4 + 45),
      spec.hingeA[1] - normal[1] * Math.max(45, maxZ * 1.4 + 45)
    );
    grad.addColorStop(0, `rgba(0, 0, 0, ${(0.12 + lift * 0.14).toFixed(3)})`);
    grad.addColorStop(0.45, `rgba(255, 246, 226, ${(0.02 + lift * 0.08).toFixed(3)})`);
    grad.addColorStop(1, "rgba(0, 0, 0, 0.07)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, stageW, stageH);
    ctx.restore();

    // Fine dark paper overlap edge shadow
    ctx.save();
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.strokeStyle = "rgba(10, 8, 6, 0.42)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }
}

function renderWorkshopReferenceStyle(
  ctx: CanvasRenderingContext2D,
  styleId: WrapStyleId,
  w: number,
  h: number,
  box: Rect,
  p: number,
  assets: WrapRenderAssets,
  petName: string
) {
  drawRefWoodBench(ctx, w, h, assets);

  const { x, y, w: bw, h: bh } = box;
  const cx = x + bw / 2;
  const cy = y + bh / 2;
  const sideW = bw * 0.52;
  const endH = bh * 0.53;

  // Grounded parcel drop shadow onto the warm rustic wood bench once wrapped
  const wrapDarken = clamp01((p - 0.5) * 2);
  if (wrapDarken > 0) {
    ctx.save();
    ctx.shadowColor = `rgba(14, 8, 3, ${(0.58 * wrapDarken).toFixed(3)})`;
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 9;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = "rgba(0,0,0,0.01)";
    ctx.fillRect(x, y, bw, bh);
    ctx.restore();
  }

  // Exact Photo-1 -> Photo-2 3x3 Pre-Creased Sheet Flap Builder
  // At p = 0: all 4 wings seamlessly tile the full 3x3 rectangle split along the 45° creases!
  // As side wings fold in, the 4 corner squares cleanly miter along those 45° creases into the Photo-2 trapezoids!
  const runPhotoRefSequence = (
    fL: number,
    fR: number,
    fT: number,
    fB: number,
    verticalFirst = false
  ) => {
    const tuckL = easeInOut(seg(fL, 0.12, 0.78));
    const tuckR = easeInOut(seg(fR, 0.12, 0.78));
    const tuckT = easeInOut(seg(fT, 0.12, 0.78));
    const tuckB = easeInOut(seg(fB, 0.12, 0.78));

    const flaps: (HingedFlapSpec & { creaseShade?: "light" | "dark" | "none" })[] = verticalFirst
      ? [
          // Top & bottom panels fold first
          {
            hingeA: [x, y],
            hingeB: [x + bw, y],
            outerPts: [
              [x - sideW + (sideW + bw * 0.12) * tuckT, y - endH],
              [x + bw + sideW - (sideW + bw * 0.12) * tuckT, y - endH],
            ],
            fold: fT,
            creaseShade: "light",
          },
          {
            hingeA: [x, y + bh],
            hingeB: [x + bw, y + bh],
            outerPts: [
              [x - sideW + (sideW + bw * 0.12) * tuckB, y + bh + endH],
              [x + bw + sideW - (sideW + bw * 0.12) * tuckB, y + bh + endH],
            ],
            fold: fB,
            creaseShade: "dark",
          },
          // Left & right tapered trapezoids close vertically at center!
          {
            hingeA: [x, y],
            hingeB: [x, y + bh],
            outerPts: [
              [x - sideW, y - endH + (endH + bh * 0.16) * Math.max(tuckT, easeInOut(seg(fL, 0.05, 0.55)))],
              [x - sideW, y + bh + endH - (endH + bh * 0.16) * Math.max(tuckB, easeInOut(seg(fL, 0.05, 0.55)))],
            ],
            fold: fL,
            creaseShade: "dark",
          },
          {
            hingeA: [x + bw, y],
            hingeB: [x + bw, y + bh],
            outerPts: [
              [x + bw + sideW, y - endH + (endH + bh * 0.16) * Math.max(tuckT, easeInOut(seg(fR, 0.05, 0.55)))],
              [x + bw + sideW, y + bh + endH - (endH + bh * 0.16) * Math.max(tuckB, easeInOut(seg(fR, 0.05, 0.55)))],
            ],
            fold: fR,
            creaseShade: "light",
          },
        ]
      : [
          // Side wings fold first (pulling in their 45° corner triangles cleanly)
          {
            hingeA: [x, y],
            hingeB: [x, y + bh],
            outerPts: [
              [x - sideW, y - endH + (endH + bh * 0.14) * tuckL],
              [x - sideW, y + bh + endH - (endH + bh * 0.14) * tuckL],
            ],
            fold: fL,
            creaseShade: "dark",
          },
          {
            hingeA: [x + bw, y],
            hingeB: [x + bw, y + bh],
            outerPts: [
              [x + bw + sideW, y - endH + (endH + bh * 0.14) * tuckR],
              [x + bw + sideW, y + bh + endH - (endH + bh * 0.14) * tuckR],
            ],
            fold: fR,
            creaseShade: "light",
          },
          // Top trapezoid: starts seamlessly filling upper half of TL & TR, then tapers to the exact Photo-2 trapezoid!
          {
            hingeA: [x, y],
            hingeB: [x + bw, y],
            outerPts: [
              [x - sideW + (sideW + bw * 0.165) * Math.max(tuckL, easeInOut(seg(fT, 0.0, 0.4))), y - endH],
              [x + bw + sideW - (sideW + bw * 0.165) * Math.max(tuckR, easeInOut(seg(fT, 0.0, 0.4))), y - endH],
            ],
            fold: fT,
            creaseShade: "light",
          },
          // Bottom trapezoid: overlaps top trapezoid cleanly across the horizontal centerline just like Photo 2!
          {
            hingeA: [x, y + bh],
            hingeB: [x + bw, y + bh],
            outerPts: [
              [x - sideW + (sideW + bw * 0.165) * Math.max(tuckL, easeInOut(seg(fB, 0.0, 0.4))), y + bh + endH],
              [x + bw + sideW - (sideW + bw * 0.165) * Math.max(tuckR, easeInOut(seg(fB, 0.0, 0.4))), y + bh + endH],
            ],
            fold: fB,
            creaseShade: "dark",
          },
        ];

    // Base sheet directly beneath the keepsake frame
    drawPolyPaper(
      ctx,
      [
        [x - 1, y - 1],
        [x + bw + 1, y - 1],
        [x + bw + 1, y + bh + 1],
        [x - 1, y + bh + 1],
      ],
      assets.paperImg,
      assets.paperColor,
      w,
      h
    );

    // Pass 1: all flat / lifting flaps behind the frame
    for (let i = flaps.length - 1; i >= 0; i--) {
      drawRefDoubleSidedFlap(ctx, flaps[i], "behind", assets, w, h);
    }

    // Subtle open-sheet crease highlights across the full 3x3 grid while still flat (Photo 1 signature!)
    const flatAmt = clamp01(1 - p * 4.5);
    if (flatAmt > 0.02) {
      ctx.save();
      ctx.globalAlpha = flatAmt;
      ctx.strokeStyle = "rgba(255, 246, 224, 0.16)";
      ctx.lineWidth = 1;
      // Vertical & horizontal crease lines extending straight off the frame edges
      ctx.beginPath();
      ctx.moveTo(x, y - endH);
      ctx.lineTo(x, y + bh + endH);
      ctx.moveTo(x + bw, y - endH);
      ctx.lineTo(x + bw, y + bh + endH);
      ctx.moveTo(x - sideW, y);
      ctx.lineTo(x + bw + sideW, y);
      ctx.moveTo(x - sideW, y + bh);
      ctx.lineTo(x + bw + sideW, y + bh);
      ctx.stroke();

      // 45° diagonal corner crease lines just like Photo 1
      ctx.strokeStyle = "rgba(255, 246, 224, 0.22)";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - sideW, y - endH);
      ctx.moveTo(x + bw, y);
      ctx.lineTo(x + bw + sideW, y - endH);
      ctx.moveTo(x, y + bh);
      ctx.lineTo(x - sideW, y + bh + endH);
      ctx.moveTo(x + bw, y + bh);
      ctx.lineTo(x + bw + sideW, y + bh + endH);
      ctx.stroke();
      ctx.restore();
    }

    // Pass 2: keepsake frame sitting physically on top of the open sheet
    drawKeepsakeFrameOnly(ctx, box, assets, petName);

    // Pass 3: flaps crossing 90° and laying down over the frame
    for (let i = 0; i < flaps.length; i++) {
      drawRefDoubleSidedFlap(ctx, flaps[i], "over", assets, w, h);
    }
  };

  // Helper: smoothly flips the wrapped & sealed parcel 180° onto its clean front face and applies the Nano Banana label
  const runFlipAndLabel = (
    flipP: number,
    labelP: number,
    drawBackSide: () => void
  ) => {
    const eFlip = easeInOut(flipP);
    if (eFlip <= 0.001) {
      drawBackSide();
      return;
    }
    const cosF = Math.cos(eFlip * Math.PI);
    const sinF = Math.sin(eFlip * Math.PI);
    const scaleX = Math.max(0.035, Math.abs(cosF));
    const liftScale = 1 + sinF * 0.085;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX * liftScale, liftScale);
    ctx.translate(-cx, -cy);

    if (eFlip < 0.5) {
      drawBackSide();
      ctx.fillStyle = `rgba(10, 6, 3, ${(sinF * 0.26).toFixed(3)})`;
      ctx.fillRect(x - 1, y - 1, bw + 2, bh + 2);
    } else {
      ctx.save();
      ctx.shadowColor = `rgba(8, 5, 2, ${(0.48 + sinF * 0.22).toFixed(3)})`;
      ctx.shadowBlur = 14 + sinF * 20;
      ctx.shadowOffsetX = 4 + sinF * 10;
      ctx.shadowOffsetY = 6 + sinF * 16;
      ctx.fillStyle = assets.paperColor;
      ctx.fillRect(x, y, bw, bh);
      ctx.restore();

      drawPolyPaper(
        ctx,
        [
          [x, y],
          [x + bw, y],
          [x + bw, y + bh],
          [x, y + bh],
        ],
        assets.paperImg,
        assets.paperColor,
        w,
        h,
        {
          shade: sinF * 0.16,
          edgeGlow: 0.24,
          border: { color: "rgba(255, 244, 224, 0.15)", width: 1 },
        }
      );

      if (labelP > 0.01) {
        drawNanoBananaParcelLabel(
          ctx,
          cx,
          cy,
          bw,
          petName,
          labelP,
          assets.labelImg ?? getEngineLabelImg()
        );
      }
    }
    ctx.restore();
  };

  switch (styleId) {
    case "ref-exact-scotch-tape": {
      const fp = seg(p, 0.0, 0.58);
      const fL = easeInOut(seg(fp, 0.0, 0.34));
      const fR = easeInOut(seg(fp, 0.16, 0.5));
      const fT = easeInOut(seg(fp, 0.48, 0.78));
      const fB = easeInOut(seg(fp, 0.7, 1.0));
      const tape = seg(p, 0.56, 0.7);
      const flip = seg(p, 0.72, 0.88);
      const label = seg(p, 0.88, 1.0);
      runFlipAndLabel(flip, label, () => {
        runPhotoRefSequence(fL, fR, fT, fB);
        drawScotchTapeStrip(ctx, cx, y + bh * 0.47, bw * 0.24, Math.max(12, bh * 0.075), tape, 0);
      });
      break;
    }

    case "ref-gold-wax-seal": {
      const fp = seg(p, 0.0, 0.58);
      const fL = easeInOut(seg(fp, 0.0, 0.34));
      const fR = easeInOut(seg(fp, 0.16, 0.5));
      const fT = easeInOut(seg(fp, 0.48, 0.78));
      const fB = easeInOut(seg(fp, 0.7, 1.0));
      const seal = seg(p, 0.56, 0.7);
      const flip = seg(p, 0.72, 0.88);
      const label = seg(p, 0.88, 1.0);
      runFlipAndLabel(flip, label, () => {
        runPhotoRefSequence(fL, fR, fT, fB);
        drawWaxPawSeal(ctx, cx, y + bh * 0.47, Math.max(13, bw * 0.125), seal);
      });
      break;
    }

    case "ref-simultaneous-bloom": {
      const fp = seg(p, 0.0, 0.58);
      const fSides = easeInOut(seg(fp, 0.0, 0.54));
      const fEnds = easeInOut(seg(fp, 0.44, 1.0));
      const sealStrip = easeOut(seg(p, 0.56, 0.7));
      const flip = seg(p, 0.72, 0.88);
      const label = seg(p, 0.88, 1.0);
      runFlipAndLabel(flip, label, () => {
        runPhotoRefSequence(fSides, fSides, fEnds, fEnds);
        if (sealStrip > 0) {
          const sw = Math.max(12, bw * 0.1);
          const sh = bh * 0.24 * sealStrip;
          drawRibbonBand(ctx, cx - sw / 2, cy - sh / 2, sw, sh, "#B8924A", "#E6C782", "#7C5E24", false);
        }
      });
      break;
    }

    case "ref-top-bottom-first": {
      const fp = seg(p, 0.0, 0.58);
      const fT = easeInOut(seg(fp, 0.0, 0.34));
      const fB = easeInOut(seg(fp, 0.16, 0.5));
      const fL = easeInOut(seg(fp, 0.46, 0.78));
      const fR = easeInOut(seg(fp, 0.66, 1.0));
      const tape = seg(p, 0.56, 0.7);
      const flip = seg(p, 0.72, 0.88);
      const label = seg(p, 0.88, 1.0);
      runFlipAndLabel(flip, label, () => {
        runPhotoRefSequence(fL, fR, fT, fB, true);
        drawScotchTapeStrip(ctx, cx, cy, bh * 0.19, Math.max(11, bw * 0.085), tape, Math.PI / 2);
      });
      break;
    }

    case "ref-double-tape-parcel": {
      const fp = seg(p, 0.0, 0.56);
      const fL = easeInOut(seg(fp, 0.0, 0.34));
      const fR = easeInOut(seg(fp, 0.16, 0.5));
      const fT = easeInOut(seg(fp, 0.48, 0.78));
      const fB = easeInOut(seg(fp, 0.7, 1.0));
      const t1 = seg(p, 0.54, 0.62);
      const t2 = seg(p, 0.6, 0.67);
      const t3 = seg(p, 0.65, 0.71);
      const flip = seg(p, 0.73, 0.88);
      const label = seg(p, 0.88, 1.0);
      runFlipAndLabel(flip, label, () => {
        runPhotoRefSequence(fL, fR, fT, fB);
        const th = Math.max(11, bh * 0.068);
        drawScotchTapeStrip(ctx, cx, y + bh * 0.47, bw * 0.24, th, t1, 0);
        drawScotchTapeStrip(ctx, x + bw * 0.15, y + bh * 0.32, bw * 0.16, th * 0.88, t2, -0.32);
        drawScotchTapeStrip(ctx, x + bw * 0.85, y + bh * 0.32, bw * 0.16, th * 0.88, t3, 0.32);
      });
      break;
    }

    case "ref-ribbon-over-trapezoid": {
      const fL = easeInOut(seg(p, 0.0, 0.24));
      const fR = easeInOut(seg(p, 0.1, 0.34));
      const fT = easeInOut(seg(p, 0.32, 0.56));
      const fB = easeInOut(seg(p, 0.48, 0.72));
      const rib = easeOut(seg(p, 0.7, 0.86));
      const bow = seg(p, 0.82, 0.96);
      const tag = seg(p, 0.88, 1.0);
      runPhotoRefSequence(fL, fR, fT, fB);
      if (rib > 0) {
        const rw = Math.max(9, bw * 0.085);
        drawRibbonBand(ctx, cx - rw / 2, y, rw, bh * rib, "#C8A054", "#F0D594", "#7D5B1E", false);
        drawRibbonBand(ctx, x, y + bh * 0.47 - rw / 2, bw * rib, rw, "#C8A054", "#F0D594", "#7D5B1E", true);
      }
      drawSatinBow(ctx, cx, y + bh * 0.47, Math.max(14, bw * 0.13), bow);
      drawGiftTag(ctx, cx + bw * 0.08, y + bh * 0.62, petName, tag, -0.14, 0.84);
      break;
    }

    case "ref-jute-eucalyptus": {
      const fL = easeInOut(seg(p, 0.0, 0.24));
      const fR = easeInOut(seg(p, 0.1, 0.34));
      const fT = easeInOut(seg(p, 0.32, 0.56));
      const fB = easeInOut(seg(p, 0.48, 0.72));
      const twine = easeOut(seg(p, 0.7, 0.85));
      const sprig = seg(p, 0.8, 0.95);
      const tag = seg(p, 0.86, 1.0);
      runPhotoRefSequence(fL, fR, fT, fB);
      if (twine > 0) {
        ctx.save();
        ctx.strokeStyle = "#A48458";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x - 1, y + bh * 0.47 - 4);
        ctx.lineTo(x + (bw + 2) * twine, y + bh * 0.47 - 4);
        ctx.moveTo(x - 1, y + bh * 0.47 + 4);
        ctx.lineTo(x + (bw + 2) * twine, y + bh * 0.47 + 4);
        ctx.stroke();
        ctx.restore();
      }
      drawEucalyptusSprig(ctx, cx - bw * 0.04, y + bh * 0.47, bw * 0.56, sprig);
      drawGiftTag(ctx, cx + bw * 0.06, y + bh * 0.6, petName, tag, -0.12, 0.84);
      break;
    }

    case "ref-kraft-band-belly": {
      const fL = easeInOut(seg(p, 0.0, 0.26));
      const fR = easeInOut(seg(p, 0.12, 0.38));
      const fT = easeInOut(seg(p, 0.36, 0.6));
      const fB = easeInOut(seg(p, 0.52, 0.76));
      const band = easeOut(seg(p, 0.76, 0.96));
      runPhotoRefSequence(fL, fR, fT, fB);
      if (band > 0) {
        const bandH = bh * 0.2;
        const by = y + bh * 0.47 - bandH / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 1, by - 4, bw + 2, bandH + 8);
        ctx.clip();
        const bx = x - bw * (1 - band);
        drawRibbonBand(ctx, bx, by, bw, bandH, "#B8924A", "#E6C782", "#7C5E24", true);
        if (band > 0.65) {
          ctx.fillStyle = "rgba(31, 35, 33, 0.85)";
          ctx.textAlign = "center";
          ctx.font = `800 ${Math.max(8, Math.round(bw * 0.068))}px sans-serif`;
          ctx.fillText(`LASTING PAWS · ${(petName || "CODY").toUpperCase()}`, bx + bw / 2, by + bandH / 2 + 3);
        }
        ctx.restore();
      }
      break;
    }
  }
}

export function renderWrapStyleFrame(
  ctx: CanvasRenderingContext2D,
  styleId: WrapStyleId,
  w: number,
  h: number,
  box: Rect,
  p: number,
  assets: WrapRenderAssets,
  petName = "Cody"
) {
  ctx.clearRect(0, 0, w, h);

  if (isWorkshopRefStyle(styleId)) {
    renderWorkshopReferenceStyle(ctx, styleId, w, h, box, p, assets, petName);
    return;
  }

  if (isTrueSheetStyle(styleId)) {
    renderTrueSheetStyle(ctx, styleId, w, h, box, p, assets, petName);
    return;
  }

  drawBaseKeepsake(ctx, w, h, box, assets, petName);

  if (p <= 0.002) return;

  const { x, y, w: bw, h: bh } = box;
  const cx = x + bw / 2;
  const cy = y + bh / 2;
  const img = assets.paperImg;
  const col = assets.paperColor;
  const curl = Math.min(18, bw * 0.09);

  switch (styleId) {
    case "classic-parcel": {
      const sL = easeInOut(seg(p, 0, 0.28));
      const sR = easeInOut(seg(p, 0.14, 0.42));
      const sT = easeInOut(seg(p, 0.38, 0.62));
      const sB = easeInOut(seg(p, 0.5, 0.74));
      const sRib = easeOut(seg(p, 0.72, 0.88));
      const sSeal = seg(p, 0.85, 1.0);
      if (sL > 0) {
        const rx = x + bw * 0.52 * sL;
        const flare = Math.sin(sL * Math.PI) * curl;
        drawPolyPaper(ctx, [[x, y], [rx, y - flare], [rx, y + bh + flare], [x, y + bh]], img, col, w, h, { shade: (1 - sL) * 0.14, edgeGlow: 0.26, shadow: { dx: 6 * sL, dy: 2, blur: 10, alpha: 0.45 * sL } });
      }
      if (sR > 0) {
        const lx = x + bw - bw * 0.52 * sR;
        const flare = Math.sin(sR * Math.PI) * curl;
        drawPolyPaper(ctx, [[x + bw, y], [lx, y - flare], [lx, y + bh + flare], [x + bw, y + bh]], img, col, w, h, { shade: (1 - sR) * 0.12, edgeGlow: 0.28, shadow: { dx: -6 * sR, dy: 2, blur: 10, alpha: 0.48 * sR } });
      }
      if (sT > 0) {
        const ty = y + bh * 0.52 * sT;
        const inset = bw * 0.14 * sT;
        drawPolyPaper(ctx, [[x, y], [x + bw, y], [x + bw - inset, ty], [x + inset, ty]], img, col, w, h, { shade: 0.06, edgeGlow: 0.28, shadow: { dx: 0, dy: 7 * sT, blur: 11, alpha: 0.48 * sT } });
      }
      if (sB > 0) {
        const by = y + bh - bh * 0.52 * sB;
        const inset = bw * 0.14 * sB;
        drawPolyPaper(ctx, [[x, y + bh], [x + bw, y + bh], [x + bw - inset, by], [x + inset, by]], img, col, w, h, { shade: 0.04, edgeGlow: 0.32, shadow: { dx: 0, dy: -6 * sB, blur: 11, alpha: 0.5 * sB } });
      }
      if (sRib > 0) {
        const rw = Math.max(8, bw * 0.075);
        drawRibbonBand(ctx, cx - rw / 2, y, rw, bh * sRib, "#B8924A", "#E6C77E", "#7B5B20", false);
        drawRibbonBand(ctx, x, cy - rw / 2, bw * sRib, rw, "#B8924A", "#E6C77E", "#7B5B20", true);
      }
      drawGiftTag(ctx, cx + 10, cy + 16, petName, seg(p, 0.86, 0.99), -0.15, Math.min(1, bw / 170));
      drawWaxPawSeal(ctx, cx, cy, Math.max(12, bw * 0.1), sSeal);
      break;
    }

    case "furoshiki-cloth": {
      const sB = easeInOut(seg(p, 0, 0.3));
      const sT = easeInOut(seg(p, 0.22, 0.52));
      const sSides = easeInOut(seg(p, 0.46, 0.8));
      const sKnot = seg(p, 0.74, 1.0);
      const linenTint = "rgba(235, 224, 206, 0.35)";
      if (sB > 0) {
        const tipY = y + bh - bh * 0.78 * sB;
        drawPolyPaper(ctx, [[x - 6, y + bh + 6], [x + bw + 6, y + bh + 6], [cx + bw * 0.12 * (1 - sB), tipY]], img, "#DDD2C0", w, h, { tint: linenTint, shade: 0.05, edgeGlow: 0.3, shadow: { dx: 0, dy: -8 * sB, blur: 14, alpha: 0.45 * sB } });
      }
      if (sT > 0) {
        const tipY = y + bh * 0.76 * sT;
        drawPolyPaper(ctx, [[x - 6, y - 6], [x + bw + 6, y - 6], [cx, tipY]], img, "#E3D8C6", w, h, { tint: linenTint, shade: 0.02, edgeGlow: 0.35, shadow: { dx: 0, dy: 8 * sT, blur: 14, alpha: 0.45 * sT } });
      }
      if (sSides > 0) {
        const lx = x + bw * 0.56 * sSides;
        drawPolyPaper(ctx, [[x - 6, y - 6], [x - 6, y + bh + 6], [lx, cy + 12], [lx, cy - 12]], img, "#D8CCB8", w, h, { tint: linenTint, shade: 0.08, edgeGlow: 0.3, shadow: { dx: 7 * sSides, dy: 3, blur: 12, alpha: 0.45 * sSides } });
        const rx = x + bw - bw * 0.56 * sSides;
        drawPolyPaper(ctx, [[x + bw + 6, y - 6], [x + bw + 6, y + bh + 6], [rx, cy + 12], [rx, cy - 12]], img, "#E0D4C0", w, h, { tint: linenTint, shade: 0.04, edgeGlow: 0.35, shadow: { dx: -7 * sSides, dy: 3, blur: 12, alpha: 0.45 * sSides } });
      }
      if (sKnot > 0) {
        const sc = easeBack(sKnot);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        for (const [ang, len] of [[-0.55, bw * 0.25], [2.55, bw * 0.25], [0.45, bw * 0.18], [-2.65, bw * 0.18]]) {
          ctx.save();
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.ellipse(len * 0.5, 0, len * 0.56, bw * 0.075, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#E5DAC7";
          ctx.fill();
          ctx.strokeStyle = "rgba(90, 74, 52, 0.35)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, bw * 0.095, 0, Math.PI * 2);
        ctx.fillStyle = "#D4C5AC";
        ctx.fill();
        ctx.strokeStyle = "rgba(90,74,52,0.4)";
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case "naname-diagonal": {
      const f1 = easeInOut(seg(p, 0, 0.26));
      const f2 = easeInOut(seg(p, 0.22, 0.48));
      const f3 = easeInOut(seg(p, 0.44, 0.72));
      const f4 = easeInOut(seg(p, 0.64, 0.88));
      const obi = easeOut(seg(p, 0.82, 1.0));
      if (f1 > 0) drawPolyPaper(ctx, [[x, y + bh], [x + bw * 0.85 * f1, y + bh], [x, y + bh - bh * 0.72 * f1]], img, col, w, h, { shade: 0.12, edgeGlow: 0.28, shadow: { dx: 5, dy: -5, blur: 10, alpha: 0.4 * f1 } });
      if (f2 > 0) drawPolyPaper(ctx, [[x + bw, y + bh], [x + bw, y + bh - bh * 0.92 * f2], [x + bw - bw * 0.85 * f2, y + bh]], img, col, w, h, { shade: 0.08, edgeGlow: 0.28, shadow: { dx: -6, dy: -4, blur: 10, alpha: 0.42 * f2 } });
      if (f3 > 0) drawPolyPaper(ctx, [[x, y], [x + bw * 0.95 * f3, y], [x + bw * 0.22 * f3, y + bh * 0.88 * f3], [x, y + bh * 0.95 * f3]], img, col, w, h, { shade: 0.05, edgeGlow: 0.3, shadow: { dx: 6, dy: 5, blur: 12, alpha: 0.45 * f3 } });
      if (f4 > 0) drawPolyPaper(ctx, [[x + bw, y], [x + bw, y + bh * 0.95 * f4], [x + bw - bw * 0.82 * f4, y + bh * 0.58 * f4], [x + bw - bw * 0.92 * f4, y]], img, col, w, h, { shade: 0.02, edgeGlow: 0.36, shadow: { dx: -7, dy: 6, blur: 12, alpha: 0.5 * f4 } });
      if (obi > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, bw, bh);
        ctx.clip();
        ctx.translate(cx, cy);
        ctx.rotate(-0.42);
        const bandH = Math.max(12, bh * 0.095);
        drawRibbonBand(ctx, -bw * 0.85, -bandH / 2, bw * 1.7 * obi, bandH, "#B8924A", "#EBD08A", "#7A5A1E", true);
        ctx.restore();
      }
      break;
    }

    case "archival-vellum": {
      const sleeve = easeInOut(seg(p, 0, 0.52));
      const flap = easeInOut(seg(p, 0.48, 0.84));
      const seal = seg(p, 0.8, 1.0);
      if (sleeve > 0) {
        const sy = y + bh - bh * sleeve;
        ctx.save();
        ctx.fillStyle = `rgba(244, 240, 232, ${(0.62 * sleeve).toFixed(3)})`;
        ctx.fillRect(x - 4, sy, bw + 8, bh * sleeve + 4);
        ctx.strokeStyle = "rgba(255, 252, 246, 0.75)";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x - 4, sy, bw + 8, bh * sleeve + 4);
        ctx.beginPath();
        ctx.moveTo(x - 4, sy);
        ctx.lineTo(x + 12, sy + 12);
        ctx.lineTo(x + 12, y + bh + 4);
        ctx.moveTo(x + bw + 4, sy);
        ctx.lineTo(x + bw - 12, sy + 12);
        ctx.lineTo(x + bw - 12, y + bh + 4);
        ctx.strokeStyle = "rgba(120, 110, 96, 0.28)";
        ctx.stroke();
        ctx.restore();
      }
      if (flap > 0) {
        const tipY = y + bh * 0.54 * flap;
        ctx.save();
        ctx.shadowColor = `rgba(10, 8, 6, ${(0.35 * flap).toFixed(3)})`;
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 6;
        ctx.beginPath();
        ctx.moveTo(x - 4, y);
        ctx.lineTo(x + bw + 4, y);
        ctx.lineTo(cx, tipY);
        ctx.closePath();
        ctx.fillStyle = "rgba(248, 244, 236, 0.78)";
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
      drawWaxPawSeal(ctx, cx, y + bh * 0.52, Math.max(12, bw * 0.1), seal);
      break;
    }

    case "magnetic-box": {
      const tray = easeOut(seg(p, 0, 0.2));
      const swing = easeInOut(seg(p, 0.16, 0.78));
      const crest = easeOut(seg(p, 0.76, 1.0));
      if (tray > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(38, 42, 40, ${tray})`;
        ctx.lineWidth = 10;
        ctx.strokeRect(x - 5, y - 5, bw + 10, bh + 10);
        ctx.restore();
      }
      if (swing > 0) {
        const lidW = (bw + 16) * swing;
        const persp = Math.sin(swing * Math.PI) * 18;
        drawPolyPaper(ctx, [[x - 8, y - 8], [x - 8 + lidW, y - 8 - persp], [x - 8 + lidW, y + bh + 8 + persp], [x - 8, y + bh + 8]], null, "#1E2220", w, h, { shade: (1 - swing) * 0.25, shadow: { dx: 12 * (1 - swing) + 4, dy: 6, blur: 16, alpha: 0.65 * swing }, border: { color: "rgba(184, 146, 74, 0.45)", width: 1.5 } });
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.beginPath();
        ctx.moveTo(x + 2, y - 7);
        ctx.lineTo(x + 2, y + bh + 7);
        ctx.stroke();
        ctx.restore();
      }
      if (crest > 0) {
        ctx.save();
        ctx.globalAlpha = crest;
        ctx.strokeStyle = "#C8A054";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 12, y + 12, bw - 24, bh - 24);
        ctx.fillStyle = "#D4AF62";
        ctx.textAlign = "center";
        ctx.font = `800 ${Math.max(9, Math.round(bw * 0.08))}px sans-serif`;
        ctx.fillText("LASTING PAWS", cx, cy - 6);
        ctx.font = `italic 600 ${Math.max(10, Math.round(bw * 0.09))}px Georgia, serif`;
        ctx.fillStyle = "#EDE4D6";
        ctx.fillText(petName || "Cody", cx, cy + 12);
        const sweepX = x + bw * 1.4 * crest - bw * 0.2;
        const grad = ctx.createLinearGradient(sweepX - 24, y, sweepX + 24, y + bh);
        grad.addColorStop(0, "rgba(255,240,190,0)");
        grad.addColorStop(0.5, "rgba(255,240,190,0.22)");
        grad.addColorStop(1, "rgba(255,240,190,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, bw, bh);
        ctx.restore();
      }
      break;
    }

    case "telescope-lid": {
      const drop = easeOut(seg(p, 0, 0.68));
      const band = easeOut(seg(p, 0.66, 1.0));
      if (drop > 0) {
        const scale = 1.24 - 0.24 * drop;
        const offsetY = -(1 - drop) * h * 0.55;
        const lw = (bw + 14) * scale;
        const lh = (bh + 14) * scale;
        const lx = cx - lw / 2;
        const ly = cy - lh / 2 + offsetY;
        ctx.save();
        ctx.globalAlpha = clamp01(drop * 2.2);
        ctx.shadowColor = `rgba(0,0,0,${(0.72 - 0.2 * drop).toFixed(3)})`;
        ctx.shadowBlur = 32 - 20 * drop;
        ctx.shadowOffsetY = 24 - 18 * drop;
        ctx.fillStyle = "#222B27";
        ctx.fillRect(lx, ly, lw, lh);
        ctx.restore();
        drawPolyPaper(ctx, [[lx, ly], [lx + lw, ly], [lx + lw, ly + lh], [lx, ly + lh]], img, "#222B27", w, h, { alpha: clamp01(drop * 2.2), border: { color: "rgba(184,146,74,0.5)", width: 1.4 } });
      }
      if (band > 0) {
        const bhBand = Math.max(18, bh * 0.16);
        const by = cy - bhBand / 2;
        drawRibbonBand(ctx, x - 7, by, (bw + 14) * band, bhBand, "#DECBB0", "#F3E8D5", "#B59C7A", true);
        if (band > 0.7) {
          ctx.save();
          ctx.globalAlpha = (band - 0.7) / 0.3;
          ctx.fillStyle = "#232725";
          ctx.textAlign = "center";
          ctx.font = `700 ${Math.max(8, Math.round(bw * 0.068))}px sans-serif`;
          ctx.fillText(`LASTING PAWS · ${(petName || "CODY").toUpperCase()}`, cx, cy + 3);
          ctx.restore();
        }
      }
      break;
    }

    case "linen-dust-bag": {
      const slide = easeInOut(seg(p, 0, 0.58));
      const cinch = easeInOut(seg(p, 0.55, 1.0));
      if (slide > 0) {
        const bagTop = y + bh - (bh + 24) * slide;
        const pinch = cinch * bw * 0.22;
        const bagPts: [number, number][] = [
          [x - 8 + pinch, bagTop],
          [x + bw + 8 - pinch, bagTop],
          [x + bw + 10, bagTop + 26],
          [x + bw + 10, y + bh + 10],
          [x - 10, y + bh + 10],
          [x - 10, bagTop + 26],
        ];
        drawPolyPaper(ctx, bagPts, null, "#E5DAC7", w, h, { shadow: { dx: 0, dy: 6, blur: 14, alpha: 0.45 * slide }, border: { color: "rgba(110, 92, 68, 0.35)", width: 1.2 } });
        ctx.save();
        ctx.beginPath();
        bagPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
        ctx.clip();
        for (let i = -3; i <= 3; i++) {
          const topX = cx + i * ((bw * 0.42 - pinch * 0.7) / 3);
          const botX = cx + i * (bw * 0.14);
          const gr = ctx.createLinearGradient(topX - 6, bagTop, topX + 6, bagTop);
          gr.addColorStop(0, "rgba(70,56,38,0)");
          gr.addColorStop(0.5, `rgba(70,56,38,${(0.16 * cinch).toFixed(3)})`);
          gr.addColorStop(1, "rgba(70,56,38,0)");
          ctx.strokeStyle = gr;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(topX, bagTop);
          ctx.lineTo(botX, y + bh + 10);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(56, 44, 30, 0.72)";
        ctx.textAlign = "center";
        ctx.font = `700 ${Math.max(8, Math.round(bw * 0.068))}px sans-serif`;
        ctx.fillText("LASTING PAWS", cx, bagTop + (y + bh - bagTop) * 0.52);
        ctx.font = `italic 600 ${Math.max(9, Math.round(bw * 0.085))}px Georgia, serif`;
        ctx.fillText(petName || "Cody", cx, bagTop + (y + bh - bagTop) * 0.62);
        ctx.restore();
        const cordY = bagTop + 18;
        const pull = 12 + cinch * 26;
        ctx.save();
        ctx.strokeStyle = "#8C7556";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x - 8 + pinch * 0.7 - pull, cordY + 4 * cinch);
        ctx.lineTo(x + bw + 8 - pinch * 0.7 + pull, cordY + 4 * cinch);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case "rigid-slipcase": {
      const slide = easeInOut(seg(p, 0, 0.78));
      const stamp = easeOut(seg(p, 0.74, 1.0));
      if (slide > 0) {
        const sw = bw + 12;
        const sh = bh + 12;
        const sx = x + bw + 30 - (bw + 36) * slide;
        const sy = y - 6;
        const notchR = Math.max(10, sh * 0.09);
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.58)";
        ctx.shadowBlur = 16;
        ctx.shadowOffsetX = -6;
        ctx.shadowOffsetY = 5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + sw, sy);
        ctx.lineTo(sx + sw, sy + sh);
        ctx.lineTo(sx, sy + sh);
        ctx.lineTo(sx, sy + sh / 2 + notchR);
        ctx.arc(sx, sy + sh / 2, notchR, Math.PI / 2, -Math.PI / 2, true);
        ctx.closePath();
        ctx.fillStyle = "#202422";
        ctx.fill();
        ctx.clip();
        fillCoverImage(ctx, img, "#202422", 0, 0, w, h);
        ctx.fillStyle = "rgba(20, 24, 22, 0.45)";
        ctx.fillRect(sx, sy, sw, sh);
        const spineW = Math.max(18, sw * 0.14);
        ctx.fillStyle = "#B8924A";
        ctx.fillRect(sx + sw - spineW, sy, spineW, sh);
        if (stamp > 0) {
          ctx.save();
          ctx.globalAlpha = stamp;
          ctx.translate(sx + sw - spineW / 2, cy);
          ctx.rotate(-Math.PI / 2);
          ctx.fillStyle = "#1B1F1D";
          ctx.textAlign = "center";
          ctx.font = `800 ${Math.max(8, Math.round(spineW * 0.48))}px sans-serif`;
          ctx.fillText(`LASTING PAWS · ${(petName || "CODY").toUpperCase()}`, 0, 3);
          ctx.restore();
        }
        ctx.restore();
      }
      break;
    }

    case "origami-pinwheel": {
      const b1 = easeInOut(seg(p, 0, 0.24));
      const b2 = easeInOut(seg(p, 0.2, 0.44));
      const b3 = easeInOut(seg(p, 0.4, 0.64));
      const b4 = easeInOut(seg(p, 0.6, 0.84));
      const lock = seg(p, 0.82, 1.0);
      if (b1 > 0) drawPolyPaper(ctx, [[x, y], [x + bw, y], [x + bw * (1 - 0.5 * b1), y + bh * 0.56 * b1], [x, y + bh * 0.5 * b1]], img, col, w, h, { shade: 0.1, edgeGlow: 0.34, shadow: { dx: 0, dy: 6 * b1, blur: 10, alpha: 0.45 * b1 } });
      if (b2 > 0) drawPolyPaper(ctx, [[x + bw, y], [x + bw, y + bh], [x + bw - bw * 0.56 * b2, y + bh * (1 - 0.5 * b2)], [x + bw - bw * 0.5 * b2, y]], img, col, w, h, { shade: 0.07, edgeGlow: 0.34, shadow: { dx: -6 * b2, dy: 2, blur: 10, alpha: 0.45 * b2 } });
      if (b3 > 0) drawPolyPaper(ctx, [[x + bw, y + bh], [x, y + bh], [x + bw * 0.5 * b3, y + bh - bh * 0.56 * b3], [x + bw, y + bh - bh * 0.5 * b3]], img, col, w, h, { shade: 0.04, edgeGlow: 0.34, shadow: { dx: 0, dy: -6 * b3, blur: 10, alpha: 0.45 * b3 } });
      if (b4 > 0) drawPolyPaper(ctx, [[x, y + bh], [x, y], [x + bw * 0.56 * b4, y + bh * 0.5 * b4], [x + bw * 0.5 * b4, y + bh]], img, col, w, h, { shade: 0.01, edgeGlow: 0.4, shadow: { dx: 6 * b4, dy: -2, blur: 10, alpha: 0.48 * b4 } });
      drawWaxPawSeal(ctx, cx, cy, Math.max(11, bw * 0.095), lock);
      break;
    }

    case "botanical-tissue": {
      const t1 = easeInOut(seg(p, 0, 0.38));
      const t2 = easeInOut(seg(p, 0.24, 0.6));
      const twine = easeOut(seg(p, 0.58, 0.8));
      const sprig = seg(p, 0.74, 1.0);
      if (t1 > 0) drawPolyPaper(ctx, [[x, y], [x + bw * t1, y], [x + bw * 0.65 * t1, y + bh], [x, y + bh]], img, "#EAE0CF", w, h, { alpha: 0.9, tint: "rgba(242,234,220,0.45)", edgeGlow: 0.35, shadow: { dx: 6, dy: 2, blur: 12, alpha: 0.35 * t1 } });
      if (t2 > 0) drawPolyPaper(ctx, [[x + bw, y], [x + bw - bw * t2, y], [x + bw - bw * 0.72 * t2, y + bh], [x + bw, y + bh]], img, "#F0E7D7", w, h, { alpha: 0.92, tint: "rgba(246,240,228,0.42)", edgeGlow: 0.4, shadow: { dx: -6, dy: 2, blur: 12, alpha: 0.38 * t2 } });
      if (twine > 0) {
        ctx.save();
        ctx.strokeStyle = "#A38255";
        ctx.lineWidth = 2.4;
        ctx.setLineDash([4, 2]);
        for (const dy of [-3, 3]) {
          ctx.beginPath();
          ctx.moveTo(x, cy + dy);
          ctx.lineTo(x + bw * twine, cy + dy);
          ctx.stroke();
        }
        ctx.restore();
      }
      drawEucalyptusSprig(ctx, cx, cy, bw * 0.62, sprig);
      drawGiftTag(ctx, cx + 10, cy + 16, petName, seg(p, 0.82, 1.0), 0.14, Math.min(1, bw / 170));
      break;
    }

    case "postal-butcher": {
      const wrap = easeInOut(seg(p, 0, 0.46));
      const tape = easeOut(seg(p, 0.44, 0.66));
      const twine = easeOut(seg(p, 0.62, 0.82));
      const stamp = easeBack(seg(p, 0.8, 1.0));
      if (wrap > 0) {
        const wHalf = bw * 0.53 * wrap;
        drawPolyPaper(ctx, [[x, y], [x + wHalf, y], [x + wHalf, y + bh], [x, y + bh]], img, "#B79263", w, h, { tint: "rgba(178, 134, 82, 0.35)", shade: 0.05, shadow: { dx: 5, dy: 0, blur: 8, alpha: 0.4 * wrap } });
        drawPolyPaper(ctx, [[x + bw, y], [x + bw - wHalf, y], [x + bw - wHalf, y + bh], [x + bw, y + bh]], img, "#C29C6C", w, h, { tint: "rgba(186, 142, 90, 0.3)", edgeGlow: 0.25, shadow: { dx: -5, dy: 0, blur: 8, alpha: 0.42 * wrap } });
      }
      if (tape > 0) {
        ctx.save();
        ctx.fillStyle = "rgba(222, 198, 158, 0.82)";
        for (const ty of [y + bh * 0.24, y + bh * 0.76]) {
          const tw = bw * 0.36 * tape;
          ctx.fillRect(cx - tw / 2, ty - 7, tw, 14);
        }
        ctx.restore();
      }
      if (twine > 0) {
        ctx.save();
        ctx.strokeStyle = "#5B4429";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx, y);
        ctx.lineTo(cx, y + bh * twine);
        ctx.moveTo(x, cy);
        ctx.lineTo(x + bw * twine, cy);
        ctx.stroke();
        ctx.restore();
      }
      if (p > 0.8) {
        ctx.save();
        ctx.translate(cx, cy - bh * 0.16);
        ctx.rotate(-0.14);
        ctx.scale(0.6 + 0.4 * stamp, 0.6 + 0.4 * stamp);
        ctx.globalAlpha = clamp01(seg(p, 0.8, 0.96)) * 0.85;
        ctx.strokeStyle = "#3E2616";
        ctx.lineWidth = 1.8;
        ctx.strokeRect(-42, -16, 84, 32);
        ctx.fillStyle = "#3E2616";
        ctx.textAlign = "center";
        ctx.font = "800 8px sans-serif";
        ctx.fillText("LASTING PAWS", 0, -3);
        ctx.font = "700 6.5px sans-serif";
        ctx.fillText("SCHAUMBURG, IL", 0, 9);
        ctx.restore();
      }
      break;
    }

    case "gatefold-belly-band": {
      const doors = easeInOut(seg(p, 0, 0.58));
      const band = easeOut(seg(p, 0.56, 1.0));
      if (doors > 0) {
        const dw = (bw / 2) * doors;
        const flare = Math.sin(doors * Math.PI) * 14;
        drawPolyPaper(ctx, [[x, y], [x + dw, y - flare], [x + dw, y + bh + flare], [x, y + bh]], img, col, w, h, { edgeGlow: 0.3, shadow: { dx: 6 * doors, dy: 0, blur: 10, alpha: 0.45 * doors } });
        drawPolyPaper(ctx, [[x + bw, y], [x + bw - dw, y - flare], [x + bw - dw, y + bh + flare], [x + bw, y + bh]], img, col, w, h, { edgeGlow: 0.3, shadow: { dx: -6 * doors, dy: 0, blur: 10, alpha: 0.45 * doors } });
      }
      if (band > 0) {
        const bandH = Math.max(24, bh * 0.22);
        const by = y - bandH + (cy - bandH / 2 - (y - bandH)) * band;
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.48)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = "#EDE4D6";
        ctx.fillRect(x - 3, by, bw + 6, bandH);
        ctx.fillStyle = "#B8924A";
        ctx.fillRect(x - 3, by, bw + 6, 2.5);
        ctx.fillRect(x - 3, by + bandH - 2.5, bw + 6, 2.5);
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "#1F2321";
        ctx.textAlign = "center";
        ctx.font = `700 ${Math.max(9, Math.round(bw * 0.085))}px Georgia, serif`;
        ctx.fillText(petName || "Cody", cx, by + bandH * 0.58);
        ctx.restore();
      }
      break;
    }

    case "velvet-pouch": {
      const drape = easeInOut(seg(p, 0, 0.65));
      const cord = easeOut(seg(p, 0.62, 1.0));
      if (drape > 0) {
        const px = bw * 0.52 * drape;
        const py = bh * 0.52 * drape;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 4, y - 4, bw + 8, bh + 8);
        ctx.clip();
        const vg = ctx.createLinearGradient(x, y, x + bw, y + bh);
        vg.addColorStop(0, "#1A2923");
        vg.addColorStop(0.35, "#2C4238");
        vg.addColorStop(0.6, "#16241E");
        vg.addColorStop(1, "#0E1713");
        ctx.fillStyle = vg;
        ctx.fillRect(x - 4, y - 4, px + 4, bh + 8);
        ctx.fillRect(x + bw - px, y - 4, px + 4, bh + 8);
        ctx.fillRect(x - 4, y - 4, bw + 8, py + 4);
        ctx.fillRect(x - 4, y + bh - py, bw + 8, py + 4);
        ctx.restore();
      }
      if (cord > 0) {
        ctx.save();
        ctx.strokeStyle = "#D4AF62";
        ctx.lineWidth = 3;
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.moveTo(x - 4, cy - 3);
        ctx.lineTo(x - 4 + (bw + 8) * cord, cy - 3);
        ctx.moveTo(x - 4, cy + 3);
        ctx.lineTo(x - 4 + (bw + 8) * cord, cy + 3);
        ctx.stroke();
        if (cord > 0.6) {
          const tc = (cord - 0.6) / 0.4;
          for (const dx of [-8, 8]) {
            ctx.beginPath();
            ctx.moveTo(cx, cy + 3);
            ctx.lineTo(cx + dx, cy + 20 * tc);
            ctx.stroke();
            ctx.fillStyle = "#C8A054";
            ctx.fillRect(cx + dx - 3.5, cy + 18 * tc, 7, 16 * tc);
          }
        }
        ctx.restore();
      }
      break;
    }

    case "diagonal-sash": {
      const f1 = easeInOut(seg(p, 0, 0.46));
      const f2 = easeInOut(seg(p, 0.42, 0.84));
      const rivet = easeBack(seg(p, 0.8, 1.0));
      if (f1 > 0) {
        const ax = x + bw - bw * f1;
        const ay = y + bh - bh * f1;
        drawPolyPaper(ctx, [[x + bw, y + bh], [ax, y + bh], [x + bw, ay]], img, "#1F2321", w, h, { shade: 0.08, border: { color: "#B8924A", width: 1.5 }, shadow: { dx: -6, dy: -6, blur: 12, alpha: 0.48 * f1 } });
      }
      if (f2 > 0) {
        const bx = x + bw * f2;
        const by = y + bh * f2;
        drawPolyPaper(ctx, [[x, y], [bx, y], [x, by]], img, "#282D2A", w, h, { border: { color: "#C8A054", width: 1.8 }, shadow: { dx: 7, dy: 7, blur: 14, alpha: 0.52 * f2 } });
      }
      if (p > 0.8) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(rivet, rivet);
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        const rg = ctx.createRadialGradient(-3, -3, 1, 0, 0, 10);
        rg.addColorStop(0, "#F2D791");
        rg.addColorStop(0.6, "#B8924A");
        rg.addColorStop(1, "#6E501A");
        ctx.fillStyle = rg;
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case "wood-crate-slide": {
      const rails = easeOut(seg(p, 0, 0.22));
      const lid = easeInOut(seg(p, 0.18, 0.82));
      const burn = easeOut(seg(p, 0.78, 1.0));
      if (rails > 0) {
        ctx.save();
        ctx.globalAlpha = rails;
        ctx.fillStyle = "#4A2E1B";
        ctx.fillRect(x - 8, y - 6, 8, bh + 14);
        ctx.fillRect(x + bw, y - 6, 8, bh + 14);
        ctx.fillRect(x - 8, y + bh, bw + 16, 8);
        ctx.restore();
      }
      if (lid > 0) {
        const lidH = bh * lid;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, bw, lidH);
        ctx.clip();
        fillCoverImage(ctx, assets.birchImg, "#E2CAA0", x, y, bw, bh);
        ctx.strokeStyle = "rgba(58, 33, 16, 0.45)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, bw - 2, lidH - 2);
        ctx.fillStyle = "rgba(58, 33, 16, 0.25)";
        ctx.beginPath();
        ctx.roundRect(cx - 16, y + 8, 32, 6, 3);
        ctx.fill();
        if (burn > 0) {
          ctx.globalAlpha = burn * 0.88;
          ctx.fillStyle = "#3B2210";
          ctx.textAlign = "center";
          ctx.font = `800 ${Math.max(8, Math.round(bw * 0.068))}px sans-serif`;
          ctx.fillText("LASTING PAWS WORKSHOP", cx, cy - 8);
          ctx.font = `700 ${Math.max(11, Math.round(bw * 0.105))}px Georgia, serif`;
          ctx.fillText(petName || "Cody", cx, cy + 10);
        }
        ctx.restore();
      }
      break;
    }

    case "accordion-pleat": {
      const fan = easeInOut(seg(p, 0, 0.76));
      const clasp = easeOut(seg(p, 0.74, 1.0));
      const pleats = 6;
      if (fan > 0) {
        const totalW = bw * fan;
        const pw = totalW / pleats;
        for (let i = 0; i < pleats; i++) {
          const px0 = x + i * pw;
          const px1 = px0 + pw;
          const isLit = i % 2 === 0;
          const peak = Math.sin((1 - fan) * Math.PI * 0.5) * 10;
          drawPolyPaper(ctx, [[px0, y + (isLit ? 0 : peak)], [px1, y + (isLit ? peak : 0)], [px1, y + bh - (isLit ? peak : 0)], [px0, y + bh - (isLit ? 0 : peak)]], img, col, w, h, { shade: isLit ? 0.02 : 0.22, edgeGlow: isLit ? 0.3 : 0.1, shadow: { dx: 3, dy: 2, blur: 6, alpha: 0.35 * fan } });
        }
      }
      if (clasp > 0) {
        const ch = Math.max(12, bh * 0.085);
        drawRibbonBand(ctx, x - 3, cy - ch / 2, (bw + 6) * clasp, ch, "#B8924A", "#F0D58C", "#7A5A1E", true);
      }
      break;
    }

    case "layered-bouquet": {
      const inner = easeInOut(seg(p, 0, 0.4));
      const outer = easeInOut(seg(p, 0.32, 0.74));
      const bow = seg(p, 0.72, 1.0);
      if (inner > 0) {
        const iw = bw * 0.54 * inner;
        drawPolyPaper(ctx, [[x, y], [x + iw, y - 6], [x + iw, y + bh], [x, y + bh]], null, "#F2EAE0", w, h, { alpha: 0.9, shadow: { dx: 5, dy: 2, blur: 10, alpha: 0.32 * inner } });
        drawPolyPaper(ctx, [[x + bw, y], [x + bw - iw, y - 6], [x + bw - iw, y + bh], [x + bw, y + bh]], null, "#EDE3D5", w, h, { alpha: 0.9, shadow: { dx: -5, dy: 2, blur: 10, alpha: 0.32 * inner } });
      }
      if (outer > 0) {
        const oh = bh * 0.86 * outer;
        drawPolyPaper(ctx, [[x - 3, y + bh + 3], [x + bw + 3, y + bh + 3], [x + bw + 3, y + bh - oh], [x - 3, y + bh - oh]], img, "#222624", w, h, { edgeGlow: 0.35, shadow: { dx: 0, dy: -6, blur: 12, alpha: 0.5 * outer } });
      }
      if (bow > 0) {
        const rw = Math.max(8, bw * 0.07);
        drawRibbonBand(ctx, x - 3, cy - rw / 2, (bw + 6) * clamp01(bow * 1.6), rw, "#C8A054", "#EED28A", "#7A5A1E", true);
        drawSatinBow(ctx, cx, cy, Math.max(18, bw * 0.16), seg(p, 0.78, 1.0));
      }
      break;
    }

    case "leather-clamshell": {
      const cover = easeInOut(seg(p, 0, 0.54));
      const corners = easeOut(seg(p, 0.5, 0.74));
      const strap = easeOut(seg(p, 0.7, 1.0));
      if (cover > 0) {
        const cw = (bw + 10) * cover;
        drawPolyPaper(ctx, [[x - 5, y - 5], [x - 5 + cw, y - 5], [x - 5 + cw, y + bh + 5], [x - 5, y + bh + 5]], null, "#222625", w, h, { shadow: { dx: 8, dy: 4, blur: 14, alpha: 0.55 * cover }, border: { color: "rgba(184, 146, 74, 0.35)", width: 1.4 } });
      }
      if (corners > 0) {
        ctx.save();
        ctx.globalAlpha = corners;
        ctx.fillStyle = "#C8A054";
        const cs = 14;
        for (const [cx0, cy0, sx, sy] of [
          [x - 5, y - 5, 1, 1],
          [x + bw + 5, y - 5, -1, 1],
          [x - 5, y + bh + 5, 1, -1],
          [x + bw + 5, y + bh + 5, -1, -1],
        ]) {
          ctx.beginPath();
          ctx.moveTo(cx0, cy0);
          ctx.lineTo(cx0 + sx * cs, cy0);
          ctx.lineTo(cx0, cy0 + sy * cs);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      if (strap > 0) {
        const sh = Math.max(14, bh * 0.095);
        const sw = (bw + 16) * strap;
        drawRibbonBand(ctx, x - 8, cy - sh / 2, sw, sh, "#8B502A", "#B26D3D", "#542D14", true);
        if (strap > 0.65) {
          ctx.save();
          ctx.strokeStyle = "#E5C170";
          ctx.lineWidth = 2.6;
          ctx.strokeRect(cx - 10, cy - sh * 0.68, 20, sh * 1.36);
          ctx.restore();
        }
      }
      break;
    }

    case "ribbon-laced": {
      const panels = easeInOut(seg(p, 0, 0.46));
      const lace = easeOut(seg(p, 0.44, 0.88));
      const bow = seg(p, 0.82, 1.0);
      const gap = bw * 0.14;
      if (panels > 0) {
        const pw = ((bw - gap) / 2) * panels;
        drawPolyPaper(ctx, [[x, y], [x + pw, y], [x + pw, y + bh], [x, y + bh]], img, col, w, h, { edgeGlow: 0.3, shadow: { dx: 5, dy: 0, blur: 10, alpha: 0.45 * panels } });
        drawPolyPaper(ctx, [[x + bw, y], [x + bw - pw, y], [x + bw - pw, y + bh], [x + bw, y + bh]], img, col, w, h, { edgeGlow: 0.3, shadow: { dx: -5, dy: 0, blur: 10, alpha: 0.45 * panels } });
      }
      if (lace > 0) {
        const rows = 5;
        const leftX = cx - gap / 2 - 4;
        const rightX = cx + gap / 2 + 4;
        ctx.save();
        for (let i = 0; i < rows; i++) {
          const ey = y + bh * (0.16 + (i / (rows - 1)) * 0.64);
          for (const ex of [leftX, rightX]) {
            ctx.beginPath();
            ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
            ctx.strokeStyle = "#C8A054";
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        }
        ctx.strokeStyle = "#E4C170";
        ctx.lineWidth = 2.2;
        const segsToDraw = Math.floor(lace * (rows - 1) * 2);
        const partial = (lace * (rows - 1) * 2) % 1;
        for (let i = 0; i < rows - 1; i++) {
          const y0 = y + bh * (0.16 + (i / (rows - 1)) * 0.64);
          const y1 = y + bh * (0.16 + ((i + 1) / (rows - 1)) * 0.64);
          const s1Idx = i * 2;
          const s2Idx = i * 2 + 1;
          if (segsToDraw >= s1Idx) {
            const f = segsToDraw > s1Idx ? 1 : partial;
            ctx.beginPath();
            ctx.moveTo(leftX, y0);
            ctx.lineTo(leftX + (rightX - leftX) * f, y0 + (y1 - y0) * f);
            ctx.stroke();
          }
          if (segsToDraw >= s2Idx) {
            const f = segsToDraw > s2Idx ? 1 : partial;
            ctx.beginPath();
            ctx.moveTo(rightX, y0);
            ctx.lineTo(rightX + (leftX - rightX) * f, y0 + (y1 - y0) * f);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      drawSatinBow(ctx, cx, y + bh * 0.84, Math.max(15, bw * 0.14), bow);
      break;
    }

    case "letterpress-trifold": {
      const bot = easeInOut(seg(p, 0, 0.42));
      const top = easeInOut(seg(p, 0.36, 0.78));
      const seal = seg(p, 0.76, 1.0);
      const cottonCol = "#EFE6D8";
      if (bot > 0) {
        const by = y + bh - bh * 0.62 * bot;
        drawPolyPaper(ctx, [[x - 3, y + bh + 3], [x + bw + 3, y + bh + 3], [x + bw + 3, by], [x - 3, by]], img, cottonCol, w, h, { tint: "rgba(242, 234, 222, 0.52)", shadow: { dx: 0, dy: -6, blur: 12, alpha: 0.4 * bot } });
      }
      if (top > 0) {
        const ty = y + bh * 0.56 * top;
        const pts: [number, number][] = [[x - 3, y - 3], [x + bw + 3, y - 3]];
        const steps = 14;
        for (let i = steps; i >= 0; i--) {
          const fx = x - 3 + ((bw + 6) * i) / steps;
          const deckle = Math.sin(i * 2.7) * 2.5;
          pts.push([fx, ty + deckle]);
        }
        drawPolyPaper(ctx, pts, img, "#F5EFE4", w, h, { tint: "rgba(248, 243, 234, 0.58)", edgeGlow: 0.4, shadow: { dx: 0, dy: 8 * top, blur: 14, alpha: 0.45 * top } });
        if (top > 0.65) {
          ctx.save();
          ctx.globalAlpha = (top - 0.65) / 0.35;
          ctx.strokeStyle = "rgba(130, 112, 86, 0.32)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 10, y + 10, bw - 20, ty - y - 22);
          ctx.fillStyle = "#4A3B2B";
          ctx.textAlign = "center";
          ctx.font = `italic 600 ${Math.max(11, Math.round(bw * 0.1))}px Georgia, serif`;
          ctx.fillText(`For ${petName || "Cody"}`, cx, y + (ty - y) * 0.52);
          ctx.restore();
        }
      }
      drawWaxPawSeal(ctx, cx, y + bh * 0.56, Math.max(13, bw * 0.105), seal, "#B8924A", "#7A5B22");
      break;
    }
  }
}

