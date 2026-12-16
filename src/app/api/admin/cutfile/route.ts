import { NextRequest, NextResponse } from "next/server";
import { buildCutFileSvg, cutFileName } from "@/lib/cutfile";
import { specFromQuery } from "@/lib/cutFileQuery";
import { assertAdminApi } from "@/lib/admin/auth";

// Reads font files from disk, so it must run on Node rather than the edge.
export const runtime = "nodejs";


export async function GET(request: NextRequest) {
  const denied = await assertAdminApi();
  if (denied) return denied;

  /* Parsed by the shared reader, which the hand-off link uses too. */
  const spec = specFromQuery(request.nextUrl.searchParams);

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
