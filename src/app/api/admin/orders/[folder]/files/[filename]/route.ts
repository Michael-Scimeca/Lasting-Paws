import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { guessMimeType, isSafeSegment, ORDERS_DIR } from "@/lib/admin/store";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolveSafeOrderFile(folder: string, filename: string): string | null {
  if (!isSafeSegment(folder) || !isSafeSegment(filename) || filename === "order.json") {
    return null;
  }
  const baseDir = path.resolve(ORDERS_DIR);
  const full = path.resolve(path.join(ORDERS_DIR, folder, filename));
  if (!full.startsWith(baseDir + path.sep)) return null;
  return full;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ folder: string; filename: string }> },
) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const { folder, filename } = await context.params;
  const fullPath = resolveSafeOrderFile(folder, filename);
  if (!fullPath) {
    return NextResponse.json({ error: "Invalid file path." }, { status: 400 });
  }

  try {
    const buffer = await fs.readFile(fullPath);
    const url = new URL(request.url);
    const download = url.searchParams.get("download") === "1";
    const mime = guessMimeType(filename);

    // Only log an actual download. Inline views are how the admin renders
    // thumbnails, and logging those would bury the real access record.
    if (download) {
      await audit({ action: "file.download", target: `${folder}/${filename}` });
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename.replace(/"/g, "")}"`,
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ folder: string; filename: string }> },
) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const { folder, filename } = await context.params;
  const fullPath = resolveSafeOrderFile(folder, filename);
  if (!fullPath) {
    return NextResponse.json({ error: "Invalid file path." }, { status: 400 });
  }

  try {
    await fs.unlink(fullPath);
    await audit({ action: "file.delete", target: `${folder}/${filename}` });
    return NextResponse.json({ deleted: true, filename });
  } catch {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
}

