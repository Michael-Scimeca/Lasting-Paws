import { NextRequest, NextResponse } from "next/server";
import { buildCutFileSvg, cutFileName, type CutFileSpec } from "@/lib/cutfile";
import { assertAdminApi } from "@/lib/admin/auth";
import { ENGRAVING_FONTS, type EngravingFontId } from "@/data/engraving-fonts";
import type { EngravingSymbolId } from "@/components/EngravingSymbols";

// Reads font files from disk, so it must run on Node rather than the edge.
export const runtime = "nodejs";

const FONT_IDS: EngravingFontId[] = ENGRAVING_FONTS.map((f) => f.id);

function num(v: string | null, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Pieces a customer is allowed to position. Anything else is ignored. */
const ARRANGEABLE = new Set(["clay", "vial", "photo", "symbol"]);

/**
 * Parse a customer arrangement off the query string.
 *
 * Compact on purpose — `clay:54,197,75,75;vial:110,197,24,56` — because JSON in
 * a URL arrives percent-encoded and unreadable, and this value ends up in
 * workshop links that people read and paste by hand.
 *
 * Each entry is `id:xMm,yMm,wMm,hMm`, centre-origin, measured from the bottom
 * left. Anything malformed is dropped rather than guessed at: a wrong number
 * here cuts a hole in the wrong place.
 */
function parseLayout(raw: string | null, widthMm: number, heightMm: number) {
  if (!raw) return { layout: undefined, layoutSizes: undefined };
  const layout: Record<string, { xMm: number; yMm: number }> = {};
  const layoutSizes: Record<string, { wMm: number; hMm: number }> = {};

  for (const part of raw.split(";")) {
    const [id, csv] = part.split(":");
    if (!id || !csv || !ARRANGEABLE.has(id)) continue;
    const n = csv.split(",").map(Number);
    if (n.length !== 4 || n.some((v) => !Number.isFinite(v))) continue;
    const [x, y, w, h] = n;
    // Reject anything outside the blank outright. Clamping would quietly move
    // the piece somewhere the customer never chose and still cut it.
    if (w <= 0 || h <= 0) continue;
    if (x - w / 2 < 0 || x + w / 2 > widthMm) continue;
    if (y - h / 2 < 0 || y + h / 2 > heightMm) continue;
    layout[id] = { xMm: x, yMm: y };
    layoutSizes[id] = { wMm: w, hMm: h };
  }

  return Object.keys(layout).length > 0
    ? { layout, layoutSizes }
    : { layout: undefined, layoutSizes: undefined };
}

export async function GET(request: NextRequest) {
  const denied = await assertAdminApi();
  if (denied) return denied;

  const q = request.nextUrl.searchParams;
  const rawFont = q.get("font") as EngravingFontId | null;
  const fontId: EngravingFontId =
    rawFont && FONT_IDS.includes(rawFont) ? rawFont : "garamond";
  const fontMeta = ENGRAVING_FONTS.find((f) => f.id === fontId);

  // The preview letter-spaces some faces (Cinzel at 0.1em, Josefin at 0.16em).
  // Dropping it here would make the cut differ from the approved proof.
  const letterSpacingEm = Number.parseFloat(fontMeta?.letterSpacing ?? "0") || 0;

  const spec: CutFileSpec = {
    reference: (q.get("ref") || "LP-DRAFT").slice(0, 32),
    petName: (q.get("pet") || "").slice(0, 60),
    dates: (q.get("dates") || "").slice(0, 40),
    line: (q.get("line") || "").slice(0, 80),
    fontId,
    letterSpacingEm,
    symbolId: (q.get("symbol") as EngravingSymbolId) || undefined,
    symbolSizeMm: num(q.get("symbolMm"), 14),
    widthMm: num(q.get("w"), 203),
    heightMm: num(q.get("h"), 254),
    clayDiscMm: q.get("disc") ? num(q.get("disc"), 0) || undefined : undefined,
    uppercaseName: fontMeta?.uppercase ?? q.get("upper") === "1",
    nameSizeMm: num(q.get("nameMm"), 18),
    /* Clamped: a kerf wider than 1 mm is not a diode beam, it is a typo, and it
     * would silently shrink every recess past usefulness. */
    kerfMm: Math.min(1, Math.max(0, num(q.get("kerf"), 0))),
  };

  const { layout, layoutSizes } = parseLayout(q.get("layout"), spec.widthMm, spec.heightMm);
  spec.layout = layout;
  spec.layoutSizes = layoutSizes;

  // Raised letters are a different operation on different material, so the file
  // changes shape rather than just its colours. Anything but an explicit
  // "raised" stays engraved.
  // Vial pocket as "24x52" — millimetres, clearance already applied by the
  // product page. Anything malformed or outside a sane range is dropped
  // rather than guessed at, exactly as a bad layout is.
  const sizeParam = (raw: string | null) => {
    if (!raw) return undefined;
    const m = /^(\d{1,3})x(\d{1,3})$/.exec(raw.trim());
    if (!m) return undefined;
    const wMm = Number(m[1]);
    const hMm = Number(m[2]);
    if (wMm < 5 || hMm < 5 || wMm > spec.widthMm || hMm > spec.heightMm) return undefined;
    return { wMm, hMm };
  };
  spec.vialPocketMm = sizeParam(q.get("vial"));
  spec.photoApertureMm = sizeParam(q.get("photo"));

  spec.letteringStyle = q.get("style") === "raised" ? "raised" : "engraved";
  spec.subLetteringStyle = q.get("subStyle") === "raised" ? "raised" : "engraved";
  spec.symbolStyle = q.get("symStyle") === "raised" ? "raised" : "engraved";

  if (!spec.petName.trim()) {
    return NextResponse.json({ error: "A name is required to cut a file." }, { status: 400 });
  }

  // The Ray5 bed is 400 x 400 mm — refuse rather than silently clip.
  const BED_MM = 400;
  if (spec.widthMm > BED_MM || spec.heightMm > BED_MM) {
    return NextResponse.json(
      { error: `${spec.widthMm} x ${spec.heightMm} mm does not fit the 400 x 400 mm bed.` },
      { status: 400 }
    );
  }

  let svg: string;
  try {
    svg = buildCutFileSvg(spec);
  } catch (err) {
    console.error("[cutfile] generation failed", err);
    return NextResponse.json(
      {
        error: "Could not build the cut file.",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="${cutFileName(spec)}"`,
      "Cache-Control": "no-store",
    },
  });
}
