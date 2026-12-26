import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { openOrder, visibleFiles } from "@/lib/account/customerOrder";
import { guessMimeType, ORDERS_DIR } from "@/lib/admin/store";
import { fileResponseHeaders } from "@/lib/uploadedFiles";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** One photo or proof from a customer's own order. Needs the order's key. */
export async function GET(
  request: Request,
  context: { params: Promise<{ reference: string; name: string }> },
) {
  const { reference, name } = await context.params;
  const key = new URL(request.url).searchParams.get("key") ?? undefined;
  const access = await openOrder(reference, key);
  // One answer for a wrong key, a wrong number and a missing file, so none of
  // them can be told apart from outside.
  const missing = NextResponse.json({ error: "File not found." }, { status: 404 });
  if (!access) return missing;

  const { theirs, proofs } = visibleFiles(access.record);
  const file = [...theirs, ...proofs].find((f) => f.name === name);
  if (!file) return missing;
  try {
    const buffer = await fs.readFile(path.join(ORDERS_DIR, access.folder, file.name));
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        ...fileResponseHeaders(file.name, buffer, guessMimeType(file.name), false),
        "X-Robots-Tag": "noindex",
      },
    });
  } catch {
    return missing;
  }
}
