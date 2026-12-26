"use client";

/**
 * Turning whatever a customer picked into something the browser, the laser and the server
 * can all actually read.
 *
 * Three things go wrong between a phone and an engraved plaque, and all three are silent:
 *
 *  1. HEIC. Uploads already accept .heic and .heif, but Chrome and Firefox cannot decode
 *     them, so `URL.createObjectURL` into an <img> shows a broken icon while the form says
 *     the upload worked. Safari renders it, so it never reproduces on the workshop machine.
 *     It is intermittent too: iOS usually transcodes on upload, but not with "Keep
 *     Originals", and not when sharing straight from Files.
 *  2. Size. A current phone photo clears the 12 MB limit on its own, so those customers are
 *     simply refused — the ones with the best cameras.
 *  3. Dimensions. Engraving wants a tight crop of the subject, not a holiday snap with a
 *     dog somewhere in it.
 *
 * This handles the first two so the preview always renders and the file always fits; the
 * crop is a separate, visible step the customer makes themselves.
 *
 * Everything runs in the browser. These are photographs of someone's dead pet, and they
 * shouldn't travel anywhere just to be looked at.
 */
import { MAX_FILE_BYTES } from "./uploadValidation";

/** Beyond this the extra pixels are past what a 10W diode resolves anyway. */
const MAX_EDGE_PX = 3000;
/** Leave headroom under the server's limit so a re-encode can't push it over. */
const TARGET_BYTES = Math.floor(MAX_FILE_BYTES * 0.8);

export interface IntakeResult {
  file: File;
  /** Object URL for previewing; the caller revokes it. */
  previewUrl: string;
  width: number;
  height: number;
  /** What was done, in words a customer can read. */
  notes: string[];
  converted: boolean;
  shrunk: boolean;
}

/**
 * HEIC by content, not by file name.
 *
 * An extension lies in both directions: phones hand over `IMG_1234.HEIC` that is really a
 * JPEG, and share sheets produce `image.jpg` that is really HEIC. heic-to sniffs the ftyp
 * box, which is the only answer that matters.
 */
export async function looksLikeHeic(file: File): Promise<boolean> {
  try {
    const { isHeic } = await import("heic-to");
    return await isHeic(file);
  } catch {
    // If detection itself fails, fall back to the name so we at least try.
    return /\.(heic|heif)$/i.test(file.name);
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("the file is damaged or isn\u2019t a picture."));
    img.src = url;
  });
}

async function measure(blob: Blob): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url);
    return { width: img.naturalWidth, height: img.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** A canvas with white under the picture, because a JPEG turns clear areas black. */
function whiteCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("this browser could not open the picture.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("this browser could not save the picture."))),
      "image/jpeg",
      quality
    )
  );
}

/** A JPEG no longer than MAX_EDGE_PX a side, at the best quality that fits the limit. */
async function shrink(blob: Blob): Promise<Blob> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, MAX_EDGE_PX / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const { canvas, ctx } = whiteCanvas(width, height);
    ctx.drawImage(img, 0, 0, width, height);
    let out = await toJpeg(canvas, 0.92);
    for (let q = 0.84; out.size > TARGET_BYTES && q > 0.5; q -= 0.08) out = await toJpeg(canvas, q);
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Normalizes one picked file: converts HEIC to JPEG, then shrinks it if it is larger than
 * the upload limit or than the laser can use. PDFs are passed through untouched — a clay
 * print sheet is a document, not a photo.
 */
export async function intakePhoto(file: File): Promise<IntakeResult> {
  const notes: string[] = [];
  let working: Blob = file;
  let name = file.name;
  let converted = false;
  let shrunk = false;

  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    const previewUrl = URL.createObjectURL(file);
    return { file, previewUrl, width: 0, height: 0, notes, converted, shrunk };
  }

  if (await looksLikeHeic(file)) {
    const { heicTo } = await import("heic-to");
    working = await heicTo({ blob: file, type: "image/jpeg", quality: 0.92 });
    name = name.replace(/\.(heic|heif)$/i, "") + ".jpg";
    converted = true;
    notes.push("Converted from iPhone HEIC so it previews and engraves correctly.");
  }

  let { width, height } = await measure(working);

  const tooManyPixels = Math.max(width, height) > MAX_EDGE_PX;
  const tooManyBytes = working.size > TARGET_BYTES;
  if (tooManyPixels || tooManyBytes) {
    working = await shrink(working);
    name = name.replace(/\.[^.]+$/, "") + ".jpg";
    ({ width, height } = await measure(working));
    shrunk = true;
    notes.push(`Resized to ${width} × ${height} pixels, which is all the detail we can use.`);
  }

  const out = new File([working], name, {
    type: working.type || "image/jpeg",
    lastModified: file.lastModified,
  });

  return {
    file: out,
    previewUrl: URL.createObjectURL(out),
    width,
    height,
    notes,
    converted,
    shrunk,
  };
}

/** Crops to a pixel rectangle and returns a JPEG. Used by the cropper. */
export async function cropToFile(
  source: File,
  area: { x: number; y: number; width: number; height: number },
  name = source.name
): Promise<File> {
  const bitmap = await createImageBitmap(source);
  const { canvas, ctx } = whiteCanvas(
    Math.max(1, Math.round(area.width)),
    Math.max(1, Math.round(area.height))
  );
  ctx.drawImage(
    bitmap,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    canvas.width,
    canvas.height
  );
  bitmap.close();
  const blob = await toJpeg(canvas, 0.92);
  return new File([blob], name.replace(/\.[^.]+$/, "") + "-crop.jpg", { type: "image/jpeg" });
}

/**
 * What a customer's photo needs to be, for the window it will sit in.
 *
 * The frame products take a printed photo behind a through-cut aperture, so the
 * binding figure is print resolution — 300 DPI — across the real aperture, not
 * anything about the screen. A 58 x 56 mm window therefore wants about
 * 685 x 661 px of actual detail.
 *
 * The engraved route is less demanding: the Ray5 photo path runs at 254 DPI by
 * default, so an image sized for print always covers it.
 *
 * The existing `MIN_LONG_SIDE_PX` of 800 clears both at every aperture the
 * catalogue uses, which is why uploads are checked against it — this function
 * exists to say so before someone picks a file, rather than after it is
 * rejected.
 */
export const PHOTO_PRINT_DPI = 300;

export function photoWindowAdvice(widthMm: number, heightMm: number) {
  const px = (mm: number) => Math.round((mm / 25.4) * PHOTO_PRINT_DPI);
  const minW = px(widthMm);
  const minH = px(heightMm);
  return {
    minW,
    minH,
    /** Round headroom so there is room to crop and still hit the minimum. */
    comfortable: Math.max(1600, Math.ceil((Math.max(minW, minH) * 2) / 100) * 100),
  };
}
