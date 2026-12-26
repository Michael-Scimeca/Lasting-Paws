import type { SniffedType } from "@/lib/uploadedFiles";

/**
 * Takes the location, the camera and the captions out of a photo before it is
 * saved. The privacy policy promises this, because a phone writes where it was
 * standing into every picture, and that is often somebody's home.
 *
 * The picture itself is not touched or re-encoded. The one thing kept from the
 * hidden part is which way up the photo goes.
 */
export function withoutHiddenData(buf: Buffer, type: SniffedType): Buffer {
  try {
    if (type === "jpeg") return cleanJpeg(buf);
    if (type === "png") return cleanPng(buf);
    if (type === "webp") return cleanWebp(buf);
    if (type === "heic") return blankHeicLocation(buf);
  } catch {
    // An unusual file. A photo we can't tidy is still the customer's photo.
  }
  return buf;
}

const EXIF_HEADER = Buffer.from("Exif\0\0", "latin1");

/** Reads and writes the numbers in an EXIF block, whichever way round they are. */
function tiffReader(t: Buffer) {
  const order = t.toString("latin1", 0, 2);
  if (order !== "II" && order !== "MM") return null;
  const little = order === "II";
  const u16 = (at: number) => (little ? t.readUInt16LE(at) : t.readUInt16BE(at));
  const u32 = (at: number) => (little ? t.readUInt32LE(at) : t.readUInt32BE(at));
  return u16(2) === 42 ? { u16, u32 } : null;
}

/** The entries of the first directory: tag number and where each one starts. */
function firstDirectory(t: Buffer): { tag: number; at: number }[] {
  const r = tiffReader(t);
  if (!r) return [];
  const start = r.u32(4);
  const count = r.u16(start);
  return Array.from({ length: count }, (_, i) => {
    const at = start + 2 + i * 12;
    return { tag: r.u16(at), at };
  });
}

function orientationOf(tiff: Buffer): number {
  try {
    const entry = firstDirectory(tiff).find((e) => e.tag === 0x0112);
    const value = entry ? tiffReader(tiff)!.u16(entry.at + 8) : 1;
    return value >= 1 && value <= 8 ? value : 1;
  } catch {
    return 1;
  }
}

/** An EXIF block that says which way up the photo goes and nothing else. */
function orientationOnly(orientation: number): Buffer {
  const t = Buffer.alloc(26);
  t.write("MM", 0, "latin1");
  t.writeUInt16BE(42, 2);
  t.writeUInt32BE(8, 4);
  t.writeUInt16BE(1, 8);
  t.writeUInt16BE(0x0112, 10);
  t.writeUInt16BE(3, 12);
  t.writeUInt32BE(1, 14);
  t.writeUInt16BE(orientation, 18);
  return t;
}

function cleanJpeg(buf: Buffer): Buffer {
  const kept: Buffer[] = [];
  let orientation = 1;
  let at = 2;
  while (at < buf.length - 1) {
    if (buf[at] !== 0xff) return buf;
    const marker = buf[at + 1];
    if (marker === 0xff) {
      at += 1;
      continue;
    }
    if (marker === 0xd9) {
      kept.push(buf.subarray(at, at + 2));
      // Phones hide a second picture, with its own location, after the end.
      break;
    }
    const end = at + 2 + buf.readUInt16BE(at + 2);
    if (end > buf.length) return buf;
    const body = buf.subarray(at + 4, end);
    const isExif = marker === 0xe1 && body.subarray(0, 6).equals(EXIF_HEADER);
    if (isExif && orientation === 1) orientation = orientationOf(body.subarray(6));
    const isColourProfile = marker === 0xe2 && body.toString("latin1", 0, 11) === "ICC_PROFILE";
    const isHidden =
      marker === 0xfe || (marker >= 0xe1 && marker <= 0xef && marker !== 0xee && !isColourProfile);
    if (!isHidden) kept.push(buf.subarray(at, end));
    at = end;
    if (marker === 0xda) {
      // The picture data runs until the next real marker.
      const from = at;
      while (at < buf.length - 1) {
        const next = buf[at + 1];
        if (buf[at] === 0xff && next !== 0x00 && next !== 0xff && !(next >= 0xd0 && next <= 0xd7)) break;
        at += 1;
      }
      if (at >= buf.length - 1) at = buf.length;
      kept.push(buf.subarray(from, at));
    }
  }
  const head = [buf.subarray(0, 2)];
  if (orientation !== 1) {
    const body = Buffer.concat([EXIF_HEADER, orientationOnly(orientation)]);
    const segment = Buffer.alloc(4);
    segment.writeUInt16BE(0xffe1, 0);
    segment.writeUInt16BE(body.length + 2, 2);
    head.push(segment, body);
  }
  return Buffer.concat([...head, ...kept]);
}

function crc32(buf: Buffer): number {
  let crc = ~0;
  for (const byte of buf) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

const PNG_HIDDEN = new Set(["eXIf", "tEXt", "zTXt", "iTXt", "tIME"]);

function cleanPng(buf: Buffer): Buffer {
  const kept: Buffer[] = [buf.subarray(0, 8)];
  let at = 8;
  while (at + 12 <= buf.length) {
    const end = at + 12 + buf.readUInt32BE(at);
    if (end > buf.length) return buf;
    const name = buf.toString("latin1", at + 4, at + 8);
    if (!PNG_HIDDEN.has(name)) kept.push(buf.subarray(at, end));
    if (name === "eXIf") {
      const orientation = orientationOf(buf.subarray(at + 8, end - 4));
      if (orientation !== 1) {
        const body = Buffer.concat([Buffer.from("eXIf", "latin1"), orientationOnly(orientation)]);
        const chunk = Buffer.alloc(body.length + 8);
        chunk.writeUInt32BE(body.length - 4, 0);
        body.copy(chunk, 4);
        chunk.writeUInt32BE(crc32(body), body.length + 4);
        kept.push(chunk);
      }
    }
    at = end;
    if (name === "IEND") break;
  }
  return Buffer.concat(kept);
}

const WEBP_HAS_EXIF = 0x08;
const WEBP_HAS_XMP = 0x04;

function cleanWebp(buf: Buffer): Buffer {
  const chunks: Buffer[] = [];
  let header: Buffer | null = null;
  let orientation = 1;
  let at = 12;
  while (at + 8 <= buf.length) {
    const size = buf.readUInt32LE(at + 4);
    const end = Math.min(buf.length, at + 8 + size + (size % 2));
    const name = buf.toString("latin1", at, at + 4);
    if (name === "EXIF") {
      const body = buf.subarray(at + 8, at + 8 + size);
      orientation = orientationOf(body.subarray(0, 6).equals(EXIF_HEADER) ? body.subarray(6) : body);
    } else if (name === "VP8X") {
      header = Buffer.from(buf.subarray(at, end));
      chunks.push(header);
    } else if (name !== "XMP ") {
      chunks.push(buf.subarray(at, end));
    }
    at = end;
  }
  if (header) header[8] &= ~(WEBP_HAS_EXIF | WEBP_HAS_XMP);
  if (header && orientation !== 1) {
    const body = orientationOnly(orientation);
    const chunk = Buffer.alloc(8);
    chunk.write("EXIF", 0, "latin1");
    chunk.writeUInt32LE(body.length, 4);
    chunks.push(chunk, body);
    header[8] |= WEBP_HAS_EXIF;
  }
  const out = Buffer.concat([buf.subarray(0, 12), ...chunks]);
  out.writeUInt32LE(out.length - 8, 4);
  return out;
}

/**
 * An iPhone photo that arrived unconverted. Its parts are found by position,
 * so nothing can be cut out; the location is overwritten where it stands.
 */
function blankHeicLocation(buf: Buffer): Buffer {
  const out = Buffer.from(buf);
  for (let at = out.indexOf(EXIF_HEADER); at >= 0; at = out.indexOf(EXIF_HEADER, at + 1)) {
    const tiff = out.subarray(at + 6);
    const r = tiffReader(tiff);
    const gps = r && firstDirectory(tiff).find((e) => e.tag === 0x8825);
    if (!r || !gps) continue;
    const start = r.u32(gps.at + 8);
    const count = r.u16(start);
    for (let i = 0; i < count; i += 1) {
      const entry = start + 2 + i * 12;
      const bytes = r.u32(entry + 4) * ([0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8][r.u16(entry + 2)] ?? 1);
      if (bytes > 4) tiff.fill(0, r.u32(entry + 8), r.u32(entry + 8) + bytes);
      tiff.fill(0, entry + 8, entry + 12);
    }
  }
  const open = out.indexOf("<x:xmpmeta");
  const close = out.indexOf("</x:xmpmeta>");
  if (open >= 0 && close > open) out.fill(0x20, open, close + 12);
  return out;
}
