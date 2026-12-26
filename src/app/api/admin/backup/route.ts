import { spawn } from "child_process";
import { existsSync } from "fs";
import { Readable } from "stream";
import { NextResponse } from "next/server";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { DATA_DIR, dataPath } from "@/lib/dataDir";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FOLDERS = [".orders", ".admin", ".inventory"];

/**
 * Everything the shop can't rebuild, as one file: orders with their photos and
 * proofs, settings, and stock. To restore, unpack it into the data folder.
 *
 * It is streamed, because the photos can add up to more than fits in memory.
 */
export async function GET() {
  const denied = await assertAdminApi();
  if (denied) return denied;

  const folders = FOLDERS.filter((f) => existsSync(dataPath(f)));
  if (folders.length === 0) {
    return NextResponse.json({ error: "There is nothing to back up yet." }, { status: 404 });
  }
  await audit({ action: "export.run", target: "backup", detail: "Full backup downloaded" });

  const tar = spawn("tar", ["-czf", "-", "-C", DATA_DIR, ...folders], {
    stdio: ["ignore", "pipe", "inherit"],
  });
  // A download that stops half way must look broken, not finished. 1 only
  // means a file changed while it was being read.
  tar.on("error", (err) => tar.stdout.destroy(err));
  tar.on("exit", (code) => {
    if (code !== 0 && code !== 1) tar.stdout.destroy(new Error(`tar stopped with ${code}`));
  });

  return new NextResponse(Readable.toWeb(tar.stdout) as ReadableStream, {
    headers: {
      "Content-Type": "application/gzip",
      "Content-Disposition": `attachment; filename="lasting-paws-backup-${new Date().toISOString().slice(0, 10)}.tar.gz"`,
      "Cache-Control": "no-store",
    },
  });
}
