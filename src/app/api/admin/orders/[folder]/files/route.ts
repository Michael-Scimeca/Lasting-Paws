import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { isSafeSegment, ORDERS_DIR, readAdminOrder, withOrderLock } from "@/lib/admin/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Deletes every photo and proof on a finished order and keeps the order.
 *
 * The privacy policy promises this after 90 days. The order, what was paid and
 * the tax on it stay, because those have to be kept for years.
 */
export async function DELETE(_req: Request, context: { params: Promise<{ folder: string }> }) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const { folder } = await context.params;
  const order = isSafeSegment(folder) ? await readAdminOrder(folder) : null;
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (!["shipped", "completed", "cancelled"].includes(order.status)) {
    return NextResponse.json({ error: "This order is still being made." }, { status: 409 });
  }

  const gone: string[] = [];
  let failed = 0;
  await withOrderLock(folder, async () => {
    for (const file of order.files) {
      try {
        await fs.unlink(path.join(ORDERS_DIR, folder, file.name));
        gone.push(file.name);
      } catch {
        failed += 1;
      }
    }
  });
  await audit({ action: "file.purge", target: folder, detail: `${gone.length} files deleted` });
  const updated = await readAdminOrder(folder);
  if (failed > 0) {
    return NextResponse.json(
      { error: `${failed} of ${order.files.length} files could not be deleted.`, order: updated },
      { status: 500 },
    );
  }
  return NextResponse.json({ order: updated, deleted: gone.length });
}
