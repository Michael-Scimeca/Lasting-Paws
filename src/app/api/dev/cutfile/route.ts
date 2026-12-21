import { NextRequest, NextResponse } from "next/server";
import { buildCutFileSvg } from "@/lib/cutfile";
import { specFromQuery } from "@/lib/cutFileQuery";

// Reads font files from disk, so it must run on Node rather than the edge.
export const runtime = "nodejs";

/**
 * The admin cut file, without the admin sign-in, for the bench test button on
 * the product page. Development only: in production this route does not exist,
 * so customers can never pull a cut file for a design they have not paid for.
 */
export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 });
  }
  const spec = specFromQuery(request.nextUrl.searchParams);
  if (!spec.petName.trim()) spec.petName = "Cody";
  try {
    return new NextResponse(buildCutFileSvg(spec), {
      headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Could not build the cut file.", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
