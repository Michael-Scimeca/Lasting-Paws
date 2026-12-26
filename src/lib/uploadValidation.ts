/**
 * Shared customer photo & clay-print upload validation for laser engraving.
 * Enforces both file type (JPG, PNG, WebP, HEIC, PDF) and minimum resolution
 * (800 × 600 px) on client and server.
 */

export const MAX_UPLOAD_FILES = 6;
/** Photos placed in pieces travel with the order as well, one per piece. */
export const MAX_PLACED_PHOTOS = 12;
/** Everything attached to one order. */
export const MAX_ORDER_BYTES = 72 * 1024 * 1024;
export const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12 MB
export const MIN_FILE_BYTES = 15 * 1024; // 15 KB — catches tiny thumbnails / empty files
export const MIN_LONG_SIDE_PX = 800;
export const MIN_SHORT_SIDE_PX = 600;
export const IDEAL_LONG_SIDE_PX = 1200;
export const IDEAL_SHORT_SIDE_PX = 800;

export const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".heic",
  ".heif",
  ".pdf",
]);

export const ALLOWED_UPLOAD_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
]);

export const ACCEPT_UPLOAD_ATTR =
  ".jpg,.jpeg,.png,.webp,.heic,.heif,.pdf,image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf";

export function getFileExtension(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx).toLowerCase() : "";
}

export function isAllowedUploadType(name: string, mimeType: string): boolean {
  const ext = getFileExtension(name);
  const cleanMime = (mimeType || "").toLowerCase().trim();
  if (cleanMime && !ALLOWED_UPLOAD_MIMES.has(cleanMime)) {
    // Some browsers report HEIC with empty or generic octet-stream mime; allow if ext is .heic/.heif
    if ((ext === ".heic" || ext === ".heif") && cleanMime === "application/octet-stream") {
      return true;
    }
    return false;
  }
  if (!ext) return Boolean(cleanMime && ALLOWED_UPLOAD_MIMES.has(cleanMime));
  return ALLOWED_UPLOAD_EXTENSIONS.has(ext);
}

export function isHeicOrPdf(name: string, mimeType: string): boolean {
  const ext = getFileExtension(name);
  const m = (mimeType || "").toLowerCase();
  return (
    ext === ".heic" ||
    ext === ".heif" ||
    ext === ".pdf" ||
    m === "image/heic" ||
    m === "image/heif" ||
    m === "application/pdf"
  );
}

export function checkEngravingDimensions(
  width: number,
  height: number,
): { ok: true; quality: "great" | "usable" } | { ok: false; reason: string } {
  const longSide = Math.max(width, height);
  const shortSide = Math.min(width, height);

  if (longSide < MIN_LONG_SIDE_PX || shortSide < MIN_SHORT_SIDE_PX) {
    return {
      ok: false,
      reason: `too small for laser engraving (${width} × ${height} px). Please upload a photo at least ${MIN_LONG_SIDE_PX} × ${MIN_SHORT_SIDE_PX} px (original phone photos work great).`,
    };
  }

  const quality =
    longSide >= IDEAL_LONG_SIDE_PX && shortSide >= IDEAL_SHORT_SIDE_PX ? "great" : "usable";
  return { ok: true, quality };
}

/**
 * Pure Node buffer parser for PNG, JPEG, and WebP pixel dimensions (no native deps).
 * Returns null for HEIC/PDF or unrecognizable headers.
 */
export function readImageDimensionsFromBuffer(
  buf: Buffer,
): { width: number; height: number; format: "png" | "jpeg" | "webp" } | null {
  if (buf.length < 24) return null;

  // PNG signature: 89 50 4E 47 0D 0A 1A 0A, IHDR width@16, height@20
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width > 0 && height > 0) return { width, height, format: "png" };
    return null;
  }

  // WebP: RIFF....WEBP
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X" && buf.length >= 30) {
      const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width, height, format: "webp" };
    }
    if (chunk === "VP8 " && buf.length >= 30) {
      const width = buf.readUInt16LE(26) & 0x3fff;
      const height = buf.readUInt16LE(28) & 0x3fff;
      if (width > 0 && height > 0) return { width, height, format: "webp" };
    }
    if (chunk === "VP8L" && buf.length >= 25) {
      const b0 = buf[21];
      const b1 = buf[22];
      const b2 = buf[23];
      const b3 = buf[24];
      const width = 1 + (((b1 & 0x3f) << 8) | b0);
      const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      if (width > 0 && height > 0) return { width, height, format: "webp" };
    }
    return null;
  }

  // JPEG: FF D8
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset++;
        continue;
      }
      while (offset < buf.length && buf[offset] === 0xff) offset++;
      if (offset >= buf.length) break;
      const marker = buf[offset++];
      // Standalone markers without length
      if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        continue;
      }
      if (offset + 2 > buf.length) break;
      const segLen = buf.readUInt16BE(offset);
      if (segLen < 2 || offset + segLen > buf.length) break;
      // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof && offset + 7 <= buf.length) {
        const height = buf.readUInt16BE(offset + 3);
        const width = buf.readUInt16BE(offset + 5);
        if (width > 0 && height > 0) return { width, height, format: "jpeg" };
        return null;
      }
      offset += segLen;
    }
  }

  return null;
}
