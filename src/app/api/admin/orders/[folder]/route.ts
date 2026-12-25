import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import {
  asDepositStatus,
  asWorkflowStatus,
  cleanCancellation,
  deleteAdminOrder,
  isSafeSegment,
  ORDERS_DIR,
  readAdminOrder,
  updateAdminOrder,
  withOrderLock,
  type AdminOrderRecord,
} from "@/lib/admin/store";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { progressOrder } from "@/lib/admin/orderProgress";
import { cleanDate, cleanNumber, cleanText } from "@/lib/orderItems";
import { safeFileName, sniffFileType, uniqueFileName } from "@/lib/uploadedFiles";
import type { ModularFrameConfig } from "@/components/ModularFrameBuilder";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ folder: string }> },
) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const { folder } = await context.params;
  const order = await readAdminOrder(folder);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ folder: string }> },
) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const { folder } = await context.params;
  if (!isSafeSegment(folder)) {
    return NextResponse.json({ error: "Invalid order folder." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const before = await readAdminOrder(folder);
  if (!before) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  if (body.status !== undefined && !asWorkflowStatus(body.status)) {
    return NextResponse.json({ error: "Unknown order status." }, { status: 400 });
  }
  if (body.depositStatus !== undefined && !asDepositStatus(body.depositStatus)) {
    return NextResponse.json({ error: "Unknown payment status." }, { status: 400 });
  }
  const cancellation = body.cancellation === undefined ? undefined : cleanCancellation(body.cancellation);
  const progress = progressOrder(
    before,
    {
      status: asWorkflowStatus(body.status),
      depositStatus: asDepositStatus(body.depositStatus),
      trackingNumber:
        typeof body.trackingNumber === "string" ? cleanText(body.trackingNumber, 120) : undefined,
      balanceDue: cleanNumber(body.balanceDue, 0, 1_000_000),
      clockStartedAt: cleanDate(body.clockStartedAt),
      shippedAt: cleanDate(body.shippedAt),
      cancellation,
    },
    new Date().toISOString(),
    body.manualOverride === true,
  );

  /* A build adjustment carries a whole config, so it is validated as an object
   * with an index that exists rather than trusted from the body. */
  let itemBuild: { index: number; frameConfig?: ModularFrameConfig; revert?: boolean } | undefined;
  const ib = body.itemBuild as Record<string, unknown> | undefined;
  if (ib && typeof ib === "object") {
    const index = typeof ib.index === "number" ? ib.index : -1;
    const okIndex = Number.isInteger(index) && index >= 0 && index < before.items.length;
    if (!okIndex) {
      return NextResponse.json({ error: "No such item on this order." }, { status: 400 });
    }
    if (ib.revert === true) itemBuild = { index, revert: true };
    else if (ib.frameConfig && typeof ib.frameConfig === "object") {
      itemBuild = { index, frameConfig: ib.frameConfig as ModularFrameConfig };
    } else {
      return NextResponse.json({ error: "No build supplied to save." }, { status: 400 });
    }
  }

  const updated = await updateAdminOrder(folder, {
    ...progress,
    itemBuild,
    adminNotes: typeof body.adminNotes === "string" ? body.adminNotes.slice(0, 20_000) : undefined,
    depositAmount: cleanNumber(body.depositAmount, 0, 1_000_000),
    promisedShipBy: cleanDate(body.promisedShipBy),
    delayNotices: Array.isArray(body.delayNotices)
      ? (body.delayNotices as NonNullable<AdminOrderRecord["delayNotices"]>)
      : undefined,
  });

  if (!updated) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (updated && itemBuild) {
    await audit({
      action: itemBuild.revert ? "order.item.build.revert" : "order.item.build",
      target: folder,
      detail: `item ${itemBuild.index + 1}`,
    });
  }

  // One audit entry per field that actually moved — the order timeline is
  // built from these, and so is the evidence pack for a chargeback.
  {
    if (before.status !== updated.status) {
      await audit({ action: "order.status", target: folder, from: before.status, to: updated.status });
    }
    if (before.depositStatus !== updated.depositStatus) {
      await audit({
        action: "order.payment",
        target: folder,
        from: before.depositStatus,
        to: updated.depositStatus,
      });
    }
    if ((before.trackingNumber ?? "") !== (updated.trackingNumber ?? "")) {
      await audit({
        action: "order.tracking",
        target: folder,
        from: before.trackingNumber || "(none)",
        to: updated.trackingNumber || "(none)",
      });
    }
    if ((before.delayNotices?.length ?? 0) !== (updated.delayNotices?.length ?? 0)) {
      const latest = updated.delayNotices?.[updated.delayNotices.length - 1];
      await audit({
        action: "order.delay_notice",
        target: folder,
        detail: `delay option notice recorded, new ship-by ${latest?.newShipBy ?? "?"}`,
      });
    }
    if (before.cancellation === undefined && updated.cancellation !== undefined) {
      await audit({
        action: "order.cancel",
        target: folder,
        detail: `${updated.cancellation.stage} — refund ${updated.cancellation.refundAmount}, fee kept ${updated.cancellation.feeRetained}`,
      });
    }
    if ((before.adminNotes ?? "") !== (updated.adminNotes ?? "")) {
      await audit({ action: "order.notes", target: folder, detail: "workshop notes edited" });
    }
  }

  return NextResponse.json({ order: updated });
}

/** Upload proof files or reference photos directly into an order folder from Admin. */
export async function POST(
  request: Request,
  context: { params: Promise<{ folder: string }> },
) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const { folder } = await context.params;
  if (!isSafeSegment(folder)) {
    return NextResponse.json({ error: "Invalid order folder." }, { status: 400 });
  }

  const existing = await readAdminOrder(folder);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Could not read uploaded files." }, { status: 400 });
  }

  const uploads = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (uploads.length === 0) {
    return NextResponse.json({ error: "No files selected." }, { status: 400 });
  }

  // Checked before any is written, so a refused upload leaves nothing behind.
  const tooBig = uploads.find((f) => f.size > 20 * 1024 * 1024);
  if (tooBig) {
    return NextResponse.json({ error: `${tooBig.name} exceeds 20 MB limit.` }, { status: 400 });
  }

  const dir = path.join(ORDERS_DIR, folder);
  const names: string[] = [];
  let hasProof = false;
  await withOrderLock(folder, async () => {
    // A second "proof.jpg" is a revision, not a replacement: the customer may
    // have approved the first one, and that is the record of what they agreed.
    const taken = await fs.readdir(dir);
    for (const file of uploads) {
      const buf = Buffer.from(await file.arrayBuffer());
      const name = uniqueFileName(safeFileName(file.name), [...taken, ...names]);
      await fs.writeFile(path.join(dir, name), buf, { flag: "wx" });
      names.push(name);
      hasProof ||= sniffFileType(buf) !== null;
    }
  });
  await audit({ action: "file.upload", target: folder, detail: names.join(", ") });

  // A picture or PDF from the workshop is the proof, so the order moves on.
  let autoAdvancedToProof = false;
  if (hasProof && (existing.status === "new" || existing.status === "deposit_paid")) {
    await updateAdminOrder(folder, { status: "proof_sent" });
    await audit({
      action: "order.status",
      target: folder,
      from: existing.status,
      to: "proof_sent",
      detail: "auto-advanced on proof upload",
    });
    autoAdvancedToProof = true;
  }

  const refreshed = await readAdminOrder(folder);
  return NextResponse.json({ order: refreshed, autoAdvancedToProof });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ folder: string }> },
) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const { folder } = await context.params;
  const ok = await deleteAdminOrder(folder);
  if (!ok) {
    return NextResponse.json({ error: "Could not delete order." }, { status: 400 });
  }
  await audit({ action: "order.delete", target: folder });
  return NextResponse.json({ deleted: true, folder });
}

