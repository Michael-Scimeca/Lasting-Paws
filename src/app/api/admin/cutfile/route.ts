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
  };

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
