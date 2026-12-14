"use client";

import { useEffect, useRef } from "react";
import { WRAP_PAPERS, WRAP_RIBBONS, type WrapPaperId, type WrapRibbonId } from "@/data/wrap-papers";
import { OFFICIAL_WAX_SEAL_SVG } from "@/data/wax-seals";

let cachedOfficialSealImg: HTMLImageElement | null = null;
function getOfficialSealImg(): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  if (!cachedOfficialSealImg) {
    const img = new Image();
    img.src = OFFICIAL_WAX_SEAL_SVG;
    cachedOfficialSealImg = img;
  }
  return cachedOfficialSealImg.complete && cachedOfficialSealImg.naturalWidth > 0
    ? cachedOfficialSealImg
    : null;
}

export interface WrapCanvasSettings {
  /** Playback speed multiplier (0.4 .. 2.0) */
  speed: number;
  /** 3D paper lift / trapezoidal flare in px (0 .. 36) */
  curlPx: number;
  /** Cast fold shadow intensity (0 .. 1.6) */
  shadowDepth: number;
  /** Ribbon/twine thickness in px (6 .. 24) */
  ribbonWidth: number;
  /** Wax seal radius scale (0.65 .. 1.5) */
  sealSize: number;
  /** Whether to tuck the Lasting Paws gift tag under the seal */
  showTag: boolean;
}

export const DEFAULT_WRAP_SETTINGS: WrapCanvasSettings = {
  speed: 1,
  curlPx: 18,
  shadowDepth: 1,
  ribbonWidth: 12,
  sealSize: 1,
  showTag: true,
};

interface BoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface KeepsakeWrapCanvasProps {
  paperId: WrapPaperId;
  ribbonId?: WrapRibbonId;
  /** Target keepsake box position in normalized stage coords (0..1) */
  boxFraction?: { x: number; y: number; w: number; h: number };
  /** Pet name printed on the workshop parcel gift tag */
  petName?: string;
  /** Live UI tuning parameters for curl, shadow, speed, ribbon, wax seal */
  settings?: Partial<WrapCanvasSettings>;
  /** Increment this number to play the wrap animation from current (or 0 if finished) -> 1 */
  playSignal?: number;
  /** Increment to pause playback wherever it currently is */
  pauseSignal?: number;
  /** Increment to smoothly unwrap back to 0 */
  unwrapSignal?: number;
  /** Optional manual scrub value 0..1 (overrides animation when provided) */
  manualProgress?: number | null;
  /** Called with live progress (0..1) during playback */
  onProgressChange?: (p: number) => void;
  /** Called when playing state changes */
  onPlayingChange?: (playing: boolean) => void;
  /** Called once wrapping completes at progress = 1 */
  onWrapComplete?: () => void;
  className?: string;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function segment(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / (end - start));
}

/**
 * Draws the realistic photographic wrapping paper clipped to an arbitrary polygon,
 * with directional fold lighting and a crisp crease highlight along the leading edge.
 */
function drawPaperFlap(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  img: HTMLImageElement | null,
  fallbackColor: string,
  stageW: number,
  stageH: number,
  shadeAlpha: number,
  highlightAlpha: number,
  shadowConfig?: { dx: number; dy: number; blur: number; alpha: number }
) {
  ctx.save();
  if (shadowConfig && shadowConfig.alpha > 0.005) {
    ctx.shadowColor = `rgba(10, 8, 6, ${Math.min(0.85, shadowConfig.alpha).toFixed(3)})`;
    ctx.shadowBlur = shadowConfig.blur;
    ctx.shadowOffsetX = shadowConfig.dx;
    ctx.shadowOffsetY = shadowConfig.dy;
  }

  ctx.beginPath();
  pts.forEach(([px, py], i) => {
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();

  ctx.fillStyle = fallbackColor;
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const stageRatio = stageW / stageH;
    let dw = stageW;
    let dh = stageH;
    let dx = 0;
    let dy = 0;
    if (imgRatio > stageRatio) {
      dw = stageH * imgRatio;
      dx = (stageW - dw) / 2;
    } else {
      dh = stageW / imgRatio;
      dy = (stageH - dh) / 2;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  if (shadeAlpha > 0.005) {
    ctx.fillStyle = `rgba(14, 12, 10, ${Math.min(0.65, shadeAlpha).toFixed(3)})`;
    ctx.fillRect(0, 0, stageW, stageH);
  }
  if (highlightAlpha > 0.005) {
    ctx.fillStyle = `rgba(255, 248, 236, ${Math.min(0.4, highlightAlpha).toFixed(3)})`;
    ctx.fillRect(0, 0, stageW, stageH);
  }

  ctx.strokeStyle = "rgba(0, 0, 0, 0.26)";
  ctx.lineWidth = 1.15;
  ctx.stroke();

  ctx.restore();
}

/** Draws the official Lasting Paws Topographic Wood-Ring Paw antique-gold wax seal. */
function drawWaxSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  scale: number,
  ribbon: (typeof WRAP_RIBBONS)[number],
  shadowDepth: number
) {
  if (scale <= 0.01) return;
  const officialImg = getOfficialSealImg();
  if (officialImg) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.shadowColor = `rgba(10, 8, 5, ${Math.min(0.65, 0.4 * shadowDepth).toFixed(3)})`;
    ctx.shadowBlur = 12 * Math.max(0.4, shadowDepth);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    const sz = radius * 2.48;
    ctx.drawImage(officialImg, -sz / 2, -sz / 2, sz, sz);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.shadowColor = `rgba(10, 8, 5, ${Math.min(0.75, 0.48 * shadowDepth).toFixed(3)})`;
  ctx.shadowBlur = 14 * Math.max(0.4, shadowDepth);
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 5;

  ctx.beginPath();
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wobble =
      1 +
      0.045 * Math.sin(a * 5 + 0.4) +
      0.025 * Math.cos(a * 3 - 0.8) +
      0.018 * Math.sin(a * 9);
    const r = radius * wobble;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  const waxGrad = ctx.createRadialGradient(
    -radius * 0.28,
    -radius * 0.28,
    radius * 0.1,
    0,
    0,
    radius * 1.1
  );
  waxGrad.addColorStop(0, ribbon.sealHighlight);
  waxGrad.addColorStop(0.45, ribbon.sealBase);
  waxGrad.addColorStop(1, ribbon.sealRim);
  ctx.fillStyle = waxGrad;
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.74, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(56, 38, 12, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.7, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 240, 200, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  const s = radius / 28;
  ctx.fillStyle = "rgba(74, 52, 18, 0.65)";
  ctx.beginPath();
  ctx.ellipse(0, 5.5 * s, 7.2 * s, 5.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const toes: [number, number, number][] = [
    [-7.5, -2.5, -0.32],
    [-2.8, -6.5, -0.1],
    [2.8, -6.5, 0.1],
    [7.5, -2.5, 0.32],
  ];
  for (const [tx, ty, rot] of toes) {
    ctx.save();
    ctx.translate(tx * s, ty * s);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.7 * s, 3.8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function KeepsakeWrapCanvas({
  paperId,
  ribbonId,
  boxFraction = { x: 0.25, y: 0.15, w: 0.5, h: 0.7 },
  petName = "Cody",
  settings,
  playSignal = 0,
  pauseSignal = 0,
  unwrapSignal = 0,
  manualProgress = null,
  onProgressChange,
  onPlayingChange,
  onWrapComplete,
  className,
}: KeepsakeWrapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const progressRef = useRef<number>(manualProgress ?? 0);
  const rafRef = useRef<number | null>(null);

  const cfg: WrapCanvasSettings = { ...DEFAULT_WRAP_SETTINGS, ...settings };
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;

  const paper = WRAP_PAPERS.find((p) => p.id === paperId) ?? WRAP_PAPERS[0];
  const ribbon =
    WRAP_RIBBONS.find((r) => r.id === (ribbonId ?? paper.recommendedRibbon)) ??
    WRAP_RIBBONS[0];

  const drawFrame = (p: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const activeCfg = cfgRef.current;

    ctx.save();
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;
    ctx.clearRect(0, 0, W, H);

    if (p <= 0.001) {
      ctx.restore();
      return;
    }

    const pad = 6;
    const box: BoxRect = {
      x: boxFraction.x * W - pad,
      y: boxFraction.y * H - pad,
      w: boxFraction.w * W + pad * 2,
      h: boxFraction.h * H + pad * 2,
    };

    const img = imgRef.current;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const curl = activeCfg.curlPx;
    const sh = activeCfg.shadowDepth;

    // ─── STAGE 1 (0.00 -> 0.28): LEFT FLAP FOLDS OVER KEEPSAKE ───
    const tLeft = easeInOutCubic(segment(p, 0.0, 0.28));
    if (tLeft > 0.001) {
      const targetReach = box.w * 0.56;
      const curReach = targetReach * tLeft;
      const lift = Math.sin(tLeft * Math.PI);
      const flare = lift * curl;
      const pts: [number, number][] = [
        [box.x, box.y],
        [box.x + curReach, box.y - flare * 0.5],
        [box.x + curReach, box.y + box.h + flare * 0.5],
        [box.x, box.y + box.h],
      ];
      drawPaperFlap(
        ctx,
        pts,
        img,
        paper.fallbackColor,
        W,
        H,
        (0.04 + (1 - tLeft) * 0.14) * sh,
        lift * 0.1,
        {
          dx: 8 + lift * 12,
          dy: 2,
          blur: (10 + lift * 16) * Math.max(0.3, sh),
          alpha: 0.36 * (0.4 + lift * 0.6) * sh,
        }
      );
    }

    // ─── STAGE 2 (0.20 -> 0.48): RIGHT FLAP FOLDS OVER & OVERLAPS SEAM ───
    const tRight = easeInOutCubic(segment(p, 0.2, 0.48));
    if (tRight > 0.001) {
      const targetReach = box.w * 0.54;
      const curReach = targetReach * tRight;
      const lift = Math.sin(tRight * Math.PI);
      const flare = lift * curl;
      const rightEdge = box.x + box.w;
      const pts: [number, number][] = [
        [rightEdge, box.y],
        [rightEdge - curReach, box.y - flare * 0.5],
        [rightEdge - curReach, box.y + box.h + flare * 0.5],
        [rightEdge, box.y + box.h],
      ];
      drawPaperFlap(
        ctx,
        pts,
        img,
        paper.fallbackColor,
        W,
        H,
        (0.02 + (1 - tRight) * 0.12) * sh,
        lift * 0.11,
        {
          dx: -(8 + lift * 12),
          dy: 2,
          blur: (10 + lift * 16) * Math.max(0.3, sh),
          alpha: 0.38 * sh,
        }
      );
    }

    // ─── STAGE 3 (0.44 -> 0.68): BOTTOM ENVELOPE TRIANGLE FOLDS UP ───
    const tBot = easeInOutCubic(segment(p, 0.44, 0.68));
    if (tBot > 0.001) {
      const lift = Math.sin(tBot * Math.PI);
      const botY = box.y + box.h;
      const reachY = box.h * 0.42 * tBot;
      const insetX = Math.min(box.w * 0.22, reachY * 0.68);
      const pts: [number, number][] = [
        [box.x, botY],
        [box.x + insetX, botY - reachY - lift * (curl * 0.5)],
        [box.x + box.w - insetX, botY - reachY - lift * (curl * 0.5)],
        [box.x + box.w, botY],
      ];
      drawPaperFlap(
        ctx,
        pts,
        img,
        paper.fallbackColor,
        W,
        H,
        (0.05 + lift * 0.08) * sh,
        lift * 0.08,
        {
          dx: 0,
          dy: -(6 + lift * 10),
          blur: (10 + lift * 12) * Math.max(0.3, sh),
          alpha: 0.34 * sh,
        }
      );
    }

    // ─── STAGE 4 (0.58 -> 0.80): TOP ENVELOPE FLAP FOLDS DOWN ───
    const tTop = easeInOutCubic(segment(p, 0.58, 0.8));
    if (tTop > 0.001) {
      const lift = Math.sin(tTop * Math.PI);
      const reachY = box.h * 0.44 * tTop;
      const insetX = Math.min(box.w * 0.24, reachY * 0.72);
      const pts: [number, number][] = [
        [box.x, box.y],
        [box.x + box.w, box.y],
        [box.x + box.w - insetX, box.y + reachY + lift * (curl * 0.5)],
        [box.x + insetX, box.y + reachY + lift * (curl * 0.5)],
      ];
      drawPaperFlap(
        ctx,
        pts,
        img,
        paper.fallbackColor,
        W,
        H,
        (0.01 + lift * 0.06) * sh,
        0.03 + lift * 0.1,
        {
          dx: 0,
          dy: 7 + lift * 10,
          blur: (12 + lift * 14) * Math.max(0.3, sh),
          alpha: 0.4 * sh,
        }
      );
    }

    if (tTop > 0.3) {
      ctx.save();
      ctx.strokeStyle = `rgba(0, 0, 0, ${(0.28 * tTop * sh).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      ctx.restore();
    }

    // ─── STAGE 5A (0.74 -> 0.90): WORKSHOP TWINE / RIBBON WRAPS ACROSS PARCEL ───
    const tRibbon = easeOutCubic(segment(p, 0.74, 0.9));
    if (tRibbon > 0.001) {
      const strapW = activeCfg.ribbonWidth;
      ctx.save();
      ctx.beginPath();
      ctx.rect(box.x - 1, box.y - 1, box.w + 2, box.h + 2);
      ctx.clip();

      ctx.shadowColor = `rgba(8, 6, 4, ${Math.min(0.75, 0.42 * sh).toFixed(3)})`;
      ctx.shadowBlur = 7 * Math.max(0.3, sh);
      ctx.shadowOffsetY = 3;

      const vLen = (box.h / 2) * tRibbon;
      const drawRibbonStrip = (rx: number, ry: number, rw: number, rh: number, isVert: boolean) => {
        const g = isVert
          ? ctx.createLinearGradient(rx, ry, rx + rw, ry)
          : ctx.createLinearGradient(rx, ry, rx, ry + rh);
        g.addColorStop(0, ribbon.strapAccent);
        g.addColorStop(0.35, ribbon.strapColor);
        g.addColorStop(0.65, ribbon.strapColor);
        g.addColorStop(1, ribbon.strapAccent);
        ctx.fillStyle = g;
        ctx.fillRect(rx, ry, rw, rh);

        ctx.save();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 0.8;
        if (isVert) {
          ctx.beginPath();
          ctx.moveTo(rx + 2, ry);
          ctx.lineTo(rx + 2, ry + rh);
          ctx.moveTo(rx + rw - 2, ry);
          ctx.lineTo(rx + rw - 2, ry + rh);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(rx, ry + 2);
          ctx.lineTo(rx + rw, ry + 2);
          ctx.moveTo(rx, ry + rh - 2);
          ctx.lineTo(rx + rw, ry + rh - 2);
          ctx.stroke();
        }
        ctx.restore();
      };

      drawRibbonStrip(cx - strapW / 2, box.y, strapW, vLen + 2, true);
      drawRibbonStrip(cx - strapW / 2, box.y + box.h - vLen - 2, strapW, vLen + 2, true);

      const hLen = (box.w / 2) * tRibbon;
      drawRibbonStrip(box.x, cy - strapW / 2, hLen + 2, strapW, false);
      drawRibbonStrip(box.x + box.w - hLen - 2, cy - strapW / 2, hLen + 2, strapW, false);

      ctx.restore();
    }

    // ─── STAGE 5B (0.85 -> 1.00): ANTIQUE-GOLD WAX PAW SEAL + WORKSHOP GIFT TAG ───
    const tSeal = segment(p, 0.85, 0.98);
    if (tSeal > 0.001) {
      const spring =
        tSeal < 0.7
          ? easeOutCubic(tSeal / 0.7) * 1.12
          : 1.12 - easeOutCubic((tSeal - 0.7) / 0.3) * 0.12;
      const baseRadius = Math.max(19, Math.min(28, Math.min(box.w, box.h) * 0.11));
      const sealRadius = baseRadius * activeCfg.sealSize;

      const tTag = easeOutCubic(segment(p, 0.88, 1.0));
      if (activeCfg.showTag && tTag > 0.01) {
        ctx.save();
        ctx.translate(cx + sealRadius * 0.75, cy + sealRadius * 0.55);
        ctx.rotate(0.14);
        ctx.globalAlpha = tTag;
        ctx.shadowColor = `rgba(8, 6, 4, ${Math.min(0.65, 0.35 * sh).toFixed(3)})`;
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;

        const tagW = Math.min(122, box.w * 0.46);
        const tagH = 38;
        ctx.fillStyle = ribbon.tagBg;
        ctx.fillRect(0, 0, tagW, tagH);

        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(184, 146, 74, 0.65)";
        ctx.lineWidth = 1;
        ctx.strokeRect(3, 3, tagW - 6, tagH - 6);

        ctx.fillStyle = ribbon.tagInk;
        ctx.font = "800 9px 'Barlow Condensed', sans-serif";
        ctx.fillText("LASTING PAWS", 10, 15);
        ctx.font = "600 10px 'Open Sans', sans-serif";
        ctx.globalAlpha = tTag * 0.84;
        const cleanPet = (petName || "Your Keepsake").trim().slice(0, 14);
        ctx.fillText(`For ${cleanPet}`, 10, 29);
        ctx.restore();
      }

      drawWaxSeal(ctx, cx, cy, sealRadius, spring, ribbon, sh);
    }

    ctx.restore();
  };

  // Preload active wrapping paper texture and redraw whenever visual settings change
  useEffect(() => {
    const img = new Image();
    img.src = paper.image;
    img.onload = () => {
      imgRef.current = img;
      drawFrame(progressRef.current);
    };
    imgRef.current = img;
    if (img.complete) drawFrame(progressRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    paper.image,
    ribbon.id,
    petName,
    cfg.curlPx,
    cfg.shadowDepth,
    cfg.ribbonWidth,
    cfg.sealSize,
    cfg.showTag,
    boxFraction.x,
    boxFraction.y,
    boxFraction.w,
    boxFraction.h,
  ]);

  // Redraw when manualProgress scrubber changes
  useEffect(() => {
    if (manualProgress !== null && manualProgress !== undefined) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      onPlayingChange?.(false);
      progressRef.current = clamp01(manualProgress);
      drawFrame(progressRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manualProgress]);

  // Pause wherever playback currently sits
  useEffect(() => {
    if (pauseSignal === 0) return;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    onPlayingChange?.(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pauseSignal]);

  // Play Wrap Animation (current or 0 -> 1)
  useEffect(() => {
    if (playSignal === 0) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const startVal = progressRef.current >= 0.99 ? 0 : progressRef.current;
    const baseDuration = 2600 / Math.max(0.25, cfgRef.current.speed);
    const duration = baseDuration * (1 - startVal);
    const t0 = performance.now();
    onPlayingChange?.(true);

    const tick = (now: number) => {
      const elapsed = now - t0;
      const frac = clamp01(elapsed / Math.max(duration, 120));
      const p = startVal + (1 - startVal) * frac;
      progressRef.current = p;
      drawFrame(p);
      onProgressChange?.(p);
      if (frac < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        onPlayingChange?.(false);
        onWrapComplete?.();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playSignal]);

  // Play Unwrap Animation (current -> 0)
  useEffect(() => {
    if (unwrapSignal === 0) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const startVal = progressRef.current;
    if (startVal <= 0.001) return;
    const duration = (950 / Math.max(0.4, cfgRef.current.speed)) * startVal;
    const t0 = performance.now();
    onPlayingChange?.(true);

    const tick = (now: number) => {
      const elapsed = now - t0;
      const frac = clamp01(elapsed / Math.max(duration, 120));
      const p = startVal * (1 - easeOutCubic(frac));
      progressRef.current = p;
      drawFrame(p);
      onProgressChange?.(p);
      if (frac < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        onPlayingChange?.(false);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unwrapSignal]);

  useEffect(() => {
    const onResize = () => drawFrame(progressRef.current);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 8,
      }}
    />
  );
}
