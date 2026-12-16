import { NextRequest, NextResponse } from "next/server";
import { buildCutFileSvg, type CutFileSpec } from "@/lib/cutfile";
import { readHandoffToken } from "@/lib/handoffLink";
import { specFromQuery } from "@/lib/cutFileQuery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The cut file for one shared job.
 *
 * Deliberately not the admin endpoint with the auth relaxed. The token names
 * exactly one geometry and this route serves that and nothing else, so a link
 * cannot be edited into a different order the way a query string could.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const payload = readHandoffToken(token);
  if (!payload) {
    return NextResponse.json({ error: "This link is not valid, or has expired." }, { status: 404 });
  }

  let spec: CutFileSpec;
  try {
    spec = specFromQuery(new URLSearchParams(payload.query));
  } catch {
    return NextResponse.json({ error: "The job on this link could not be read." }, { status: 400 });
  }
  /* Kerf is never carried across. It compensates for the beam that cut it
   * here, and the whole point of this link is that somebody else's machine is
   * doing the cutting. They take out their own. */
  spec.kerfMm = 0;

  const svg = buildCutFileSvg(spec);
  const name = `${payload.reference.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-cut-file.svg`;
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
