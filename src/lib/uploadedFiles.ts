import path from "path";
import {
  ALLOWED_UPLOAD_EXTENSIONS,
  getFileExtension,
  isAllowedUploadType,
} from "@/lib/uploadValidation";

/**
 * Server-side handling of files people send us.
 *
 * The name and the type on an upload are both chosen by the sender, so neither
 * decides anything here. What a file is comes from its first bytes, and what
 * it is called is rebuilt so it cannot land outside its folder or on top of
 * something already there.
 */

export type SniffedType = "jpeg" | "png" | "webp" | "gif" | "heic" | "pdf";

const SNIFFED_EXT: Record<SniffedType, string[]> = {
  jpeg: [".jpg", ".jpeg"],
  png: [".png"],
  webp: [".webp"],
  gif: [".gif"],
  heic: [".heic", ".heif"],
  pdf: [".pdf"],
};

export const SNIFFED_MIME: Record<SniffedType, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  heic: "image/heic",
  pdf: "application/pdf",
};

export function sniffFileType(buf: Buffer): SniffedType | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.readUInt32BE(0) === 0x89504e47 && buf.readUInt32BE(4) === 0x0d0a1a0a) return "png";
  const head = buf.toString("latin1", 0, 12);
  if (head.startsWith("RIFF") && head.endsWith("WEBP")) return "webp";
  if (head.startsWith("GIF87a") || head.startsWith("GIF89a")) return "gif";
  if (head.slice(4, 8) === "ftyp") {
    return /^(heic|heix|hevc|hevx|heim|heis|hevm|hevs|mif1|msf1)$/.test(head.slice(8, 12))
      ? "heic"
      : null;
  }
  // Some scanners put a few bytes before the header; the spec allows 1024.
  if (buf.toString("latin1", 0, Math.min(buf.length, 1024)).includes("%PDF-")) return "pdf";
  return null;
}

/**
 * A name that is safe to write and still recognisable.
 *
 * Letters of every alphabet are kept. Replacing them all with "_" turned
 * 写真.png and モチ.png into the same "_.png", and the second one overwrote
 * the first.
 */
export function safeFileName(name: string): string {
  const base = path
    .basename(name.replace(/\\/g, "/"))
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}._\- ]+/gu, "_")
    .replace(/^[.\s]+/, "")
    .trim();
  const ext = path.extname(base).slice(0, 12);
  let stem = base.slice(0, base.length - path.extname(base).length) || "upload";
  // File systems count bytes, and one Japanese character is three of them.
  while (Buffer.byteLength(stem) > 150) stem = [...stem].slice(0, -1).join("");
  return `${stem.trim() || "upload"}${ext}`;
}

/** Names the folder already uses for itself. */
const RESERVED = new Set(["order.json"]);

/**
 * The same name, or the same name with a number, whichever is free.
 *
 * Compared without case because a Mac's disk treats Photo.JPG and photo.jpg as
 * one file.
 */
export function uniqueFileName(name: string, taken: Iterable<string>): string {
  const used = new Set([...taken].map((t) => t.normalize("NFC").toLowerCase()));
  const free = (n: string) => !RESERVED.has(n.toLowerCase()) && !used.has(n.normalize("NFC").toLowerCase());
  if (free(name)) return name;
  const ext = path.extname(name);
  const stem = name.slice(0, name.length - ext.length);
  for (let i = 2; ; i += 1) {
    const candidate = `${stem} (${i})${ext}`;
    if (free(candidate)) return candidate;
  }
}

export type CustomerFile =
  | { ok: true; name: string; type: SniffedType }
  | { ok: false; error: string };

/** Photos and PDFs only, judged by content, with an extension that matches. */
export function checkCustomerFile(name: string, mime: string, buf: Buffer): CustomerFile {
  const refused = {
    ok: false as const,
    error: `${name || "That file"} isn't a photo or PDF. Please attach a JPEG, PNG, WebP, HEIC or PDF.`,
  };
  const type = sniffFileType(buf);
  if (!type || type === "gif") return refused;
  // A phone may send no type at all, or a generic one; the content has already
  // settled it. A type or extension that names something else is refused.
  const ext = getFileExtension(name);
  if (ext && !ALLOWED_UPLOAD_EXTENSIONS.has(ext)) return refused;
  if (mime && mime !== "application/octet-stream" && !isAllowedUploadType(name || "x", mime)) {
    return refused;
  }
  let clean = safeFileName(name || "upload");
  if (!SNIFFED_EXT[type].includes(getFileExtension(clean))) {
    clean = `${clean.slice(0, clean.length - path.extname(clean).length)}${SNIFFED_EXT[type][0]}`;
  }
  return { ok: true, name: clean, type };
}

/** Content-Disposition for any name, including ones a header cannot carry. */
export function contentDisposition(kind: "inline" | "attachment", filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "");
  const utf8 = encodeURIComponent(filename).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `${kind}; filename="${ascii}"; filename*=UTF-8''${utf8}`;
}

/**
 * Headers for handing a stored file back to a browser.
 *
 * Only photos and PDFs open in the page, and only when their contents say that
 * is what they are. Everything else is a download: an SVG or HTML file opened
 * on this site's address runs as this site, and on the admin's screen that
 * means running as the admin.
 */
export function fileResponseHeaders(
  filename: string,
  buf: Buffer,
  fallbackMime: string,
  forceDownload: boolean,
): Record<string, string> {
  const type = sniffFileType(buf);
  const inline = type !== null && !forceDownload;
  const headers: Record<string, string> = {
    "Content-Type": type ? SNIFFED_MIME[type] : fallbackMime,
    "Content-Disposition": contentDisposition(inline ? "inline" : "attachment", filename),
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=60",
  };
  if (type !== "pdf") headers["Content-Security-Policy"] = "default-src 'none'; sandbox";
  return headers;
}
