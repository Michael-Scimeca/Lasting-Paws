"use client";

import { useEffect, useState } from "react";

/**
 * A pet photo the way a diode laser burns it into the backer board.
 *
 * A laser has one colour: scorched wood. It cannot print grey, so photo
 * engraving software (LightBurn, LaserGRBL) turns the photo into a field of
 * burned and unburned dots, a dither, and the eye blends them back into tone.
 * Showing the customer their colour photo with a sepia filter would promise a
 * smoothness the wood will never have, so this does what the machine does:
 * levels the photo, dithers it, and lays the dots on the wood grain as burn.
 *
 * The dot pitch here is coarser than the real 0.08 mm line interval so the
 * dither still reads at preview size; the character of the result is the same.
 */

export type EngravedPhotoShape = "circle" | "oval" | "square" | "rounded" | "arch";

/** Shapes a photo can be engraved in. Frame-only styles fall back to these. */
export function engravedShapeFor(style: string): EngravedPhotoShape {
  switch (style) {
    case "circle":
    case "oval":
    case "square":
    case "rounded":
    case "arch":
      return style;
    case "scalloped":
      return "rounded";
    default:
      return "square";
  }
}

const SHAPE_ASPECT: Record<EngravedPhotoShape, number> = {
  circle: 1,
  oval: 487 / 640,
  square: 1,
  rounded: 1,
  arch: 452 / 640,
};

const SHAPE_RADIUS: Record<EngravedPhotoShape, string> = {
  circle: "50%",
  oval: "50%",
  square: "0",
  rounded: "12%",
  arch: "50% 50% 0 0 / 36% 36% 0 0",
};

/** Long side of the dither grid, in dots. */
const GRID = 300;

/**
 * Burns `src` into a transparent PNG: every burned dot is scorch-brown, every
 * unburned dot is clear so the wood shows through. Cover-cropped to the shape's
 * aspect ratio, centred, the same way the printed photo is cropped.
 */
async function burnPhoto(src: string, aspect: number, dark: boolean): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("photo failed to load"));
    el.src = src;
  });

  const w = aspect >= 1 ? GRID : Math.round(GRID * aspect);
  const h = aspect >= 1 ? Math.round(GRID / aspect) : GRID;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no canvas");

  // Cover crop.
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);

  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  const n = w * h;
  const lum = new Float32Array(n);

  // Luminance, then auto-levels on the 1st/99th percentile: a laser needs the
  // full range or the whole portrait burns to one mid-brown.
  const hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) {
    const v = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
    lum[i] = v;
    hist[Math.round(v)]++;
  }
  const pct = (p: number) => {
    let acc = 0;
    for (let v = 0; v < 256; v++) {
      acc += hist[v];
      if (acc >= n * p) return v;
    }
    return 255;
  };
  const lo = pct(0.01);
  const hi = Math.max(lo + 1, pct(0.99));

  for (let i = 0; i < n; i++) {
    let v = (lum[i] - lo) / (hi - lo);
    v = Math.min(1, Math.max(0, v));
    // Wood is already mid-tone and burn spreads, so lift the shadows a touch
    // the way engravers do before dithering, or faces fill in.
    v = Math.pow(v, 0.82);
    lum[i] = v;
  }

  // Light sharpening so fur and eyes survive the dither.
  const sharp = new Float32Array(n);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const up = lum[Math.max(0, y - 1) * w + x];
      const dn = lum[Math.min(h - 1, y + 1) * w + x];
      const lf = lum[y * w + Math.max(0, x - 1)];
      const rt = lum[y * w + Math.min(w - 1, x + 1)];
      sharp[i] = lum[i] + 0.6 * (4 * lum[i] - up - dn - lf - rt) / 4;
    }
  }

  // Jarvis-Judice-Ninke error diffusion, the dither LightBurn recommends for
  // photos on wood: softer than Floyd-Steinberg, less wormy.
  const JJN: [number, number, number][] = [
    [1, 0, 7], [2, 0, 5],
    [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3],
    [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1],
  ];
  const burn = new Uint8Array(n);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const old = sharp[i];
      const on = old < 0.5 ? 1 : 0;
      burn[i] = on;
      const err = old - (on ? 0 : 1);
      for (const [dx, dy, wgt] of JJN) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || xx >= w || yy >= h) continue;
        sharp[yy * w + xx] += (err * wgt) / 48;
      }
    }
  }

  // Scorch colour. On pale maple and birch the burn is a deep brown; on
  // walnut the wood is nearly as dark as the burn, which is the honest
  // reason the preview looks faint there.
  const [r, g, b] = dark ? [18, 10, 6] : [52, 28, 13];
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    px[o] = r;
    px[o + 1] = g;
    px[o + 2] = b;
    // Slight variation per dot: real burn is never perfectly even.
    px[o + 3] = burn[i] ? 200 + ((i * 2654435761) >>> 27) * 1.7 : 0;
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/png");
}

export function LaserEngravedPhoto({
  photoSrc,
  shape,
  darkWood,
}: {
  photoSrc: string;
  shape: EngravedPhotoShape;
  darkWood: boolean;
}) {
  const [burned, setBurned] = useState<string | null>(null);
  const aspect = SHAPE_ASPECT[shape];

  useEffect(() => {
    let live = true;
    burnPhoto(photoSrc, aspect, darkWood)
      .then((url) => live && setBurned(url))
      .catch(() => live && setBurned(null));
    return () => {
      live = false;
    };
  }, [photoSrc, aspect, darkWood]);

  return (
    <div
      aria-label="Pet photo laser-engraved into the wood"
      role="img"
      style={{
        position: "relative",
        width: aspect >= 1 ? "100%" : `${aspect * 100}%`,
        aspectRatio: `${aspect}`,
        maxHeight: "100%",
        borderRadius: SHAPE_RADIUS[shape],
        overflow: "hidden",
        // A photo engraving burns a hair below the surface; a very soft inner
        // edge sells that without inventing a frame that isn't there.
        boxShadow: darkWood
          ? "inset 0 0 0 1px rgba(10, 6, 3, 0.35)"
          : "inset 0 0 0 1px rgba(60, 32, 14, 0.28), inset 0 1px 3px rgba(60, 32, 14, 0.18)",
        mixBlendMode: "multiply",
      }}
    >
      {burned && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={burned}
          alt=""
          draggable={false}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            imageRendering: "auto",
            opacity: darkWood ? 0.55 : 0.92,
            // Burn spreads slightly into the grain.
            filter: "blur(0.25px)",
          }}
        />
      )}
    </div>
  );
}
