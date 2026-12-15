import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import {
  deleteAdminOrder,
  isSafeSegment,
  ORDERS_DIR,
  readAdminOrder,
  updateAdminOrder,
  type AdminOrderRecord,
  type DepositPaymentStatus,
  type OrderWorkflowStatus,
} from "@/lib/admin/store";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import type { ModularFrameConfig } from "@/components/ModularFrameBuilder";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeFileName(name: string) {
  const base = path.basename(name).replace(/[^\w.\- ]+/g, "_").slice(0, 120);
  return base || "upload";
}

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
  const manualOverride = body.manualOverride === true;

  let nextStatus: OrderWorkflowStatus | undefined =
    typeof body.status === "string" ? (body.status as OrderWorkflowStatus) : undefined;
  let nextDepositStatus: DepositPaymentStatus | undefined =
    typeof body.depositStatus === "string"
      ? (body.depositStatus as DepositPaymentStatus)
      : undefined;
  const nextTracking =
    typeof body.trackingNumber === "string" ? body.trackingNumber.trim() : undefined;
  let nextBalanceDue =
    typeof body.balanceDue === "number" && Number.isFinite(body.balanceDue)
      ? body.balanceDue
      : undefined;
  let nextClockStartedAt =
    typeof body.clockStartedAt === "string" ? body.clockStartedAt : undefined;
  let nextShippedAt = typeof body.shippedAt === "string" ? body.shippedAt : undefined;

  // Automatic workflow & payment progression (skipped only on explicit manual override)
  if (before && !manualOverride) {
    const nowIso = new Date().toISOString();
    const effectiveStatus = nextStatus ?? before.status;
    const effectiveDeposit = nextDepositStatus ?? before.depositStatus;
    const isExceptionPay =
      effectiveDeposit === "refunded" ||
      effectiveDeposit === "partially_refunded" ||
      effectiveDeposit === "fee_retained" ||
      effectiveDeposit === "disputed";

    // 1. Tracking number newly entered -> automatically Shipped + Paid in Full + shippedAt
    const trackingAdded =
      typeof nextTracking === "string" &&
      nextTracking.length > 0 &&
      nextTracking !== (before.trackingNumber ?? "");
    if (trackingAdded && effectiveStatus !== "completed" && effectiveStatus !== "cancelled") {
      nextStatus = "shipped";
      if (!before.shippedAt && !nextShippedAt) nextShippedAt = nowIso;
      if (!isExceptionPay) {
        nextDepositStatus = "paid_in_full";
        nextBalanceDue = 0;
      }
    }

    const resolvedStatus = nextStatus ?? before.status;

    // 2. Approved / Engraving -> start production clock & flip deposit_paid -> balance_due (or paid_in_full if $0 due)
    if (resolvedStatus === "approved" || resolvedStatus === "engraving") {
      if (!before.clockStartedAt && !nextClockStartedAt) {
        nextClockStartedAt = nowIso;
      }
      if (!isExceptionPay && (effectiveDeposit === "deposit_paid" || effectiveDeposit === "deposit_pending")) {
        nextDepositStatus = (before.balanceDue ?? 0) > 0 ? "balance_due" : "paid_in_full";
      }
    }

    // 3. Shipped / Ready for Pickup / Completed -> stamp shippedAt & mark paid_in_full
    if (resolvedStatus === "shipped" || resolvedStatus === "completed") {
      if (!before.shippedAt && !nextShippedAt) {
        nextShippedAt = nowIso;
      }
      if (!isExceptionPay && effectiveDeposit !== "paid_in_full") {
        nextDepositStatus = "paid_in_full";
        nextBalanceDue = 0;
      }
    } else if (resolvedStatus === "ready_pickup") {
      if (!isExceptionPay && (effectiveDeposit === "deposit_paid" || effectiveDeposit === "deposit_pending")) {
        nextDepositStatus = (before.balanceDue ?? 0) > 0 ? "balance_due" : "paid_in_full";
      }
    }

    // 4. Payment marked Paid in Full -> zero balanceDue and advance "new" -> "deposit_paid"
    const resolvedDeposit = nextDepositStatus ?? before.depositStatus;
    if (resolvedDeposit === "paid_in_full") {
      nextBalanceDue = 0;
      if (resolvedStatus === "new") nextStatus = "deposit_paid";
    } else if (resolvedDeposit === "deposit_paid" && resolvedStatus === "new") {
      nextStatus = "deposit_paid";
    } else if (
      (resolvedDeposit === "refunded" || resolvedDeposit === "fee_retained") &&
      resolvedStatus !== "cancelled"
    ) {
      nextStatus = "cancelled";
    }
  }

  /* A build adjustment carries a whole config, so it is validated as an object
   * with an index that exists rather than trusted from the body. */
  let itemBuild: { index: number; frameConfig?: ModularFrameConfig; revert?: boolean } | undefined;
  const ib = body.itemBuild as Record<string, unknown> | undefined;
  if (ib && typeof ib === "object") {
    const index = typeof ib.index === "number" ? ib.index : -1;
    const okIndex = Number.isInteger(index) && index >= 0 && index < (before?.items?.length ?? 0);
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
    itemBuild,
    status: nextStatus,
    depositStatus: nextDepositStatus,
    trackingNumber: nextTracking,
    adminNotes: typeof body.adminNotes === "string" ? body.adminNotes : undefined,
    depositAmount:
      typeof body.depositAmount === "number" && Number.isFinite(body.depositAmount)
        ? body.depositAmount
        : undefined,
    balanceDue: nextBalanceDue,
    promisedShipBy:
      typeof body.promisedShipBy === "string" ? body.promisedShipBy : undefined,
    clockStartedAt: nextClockStartedAt,
    shippedAt: nextShippedAt,
    delayNotices: Array.isArray(body.delayNotices)
      ? (body.delayNotices as NonNullable<AdminOrderRecord["delayNotices"]>)
      : undefined,
    cancellation:
      body.cancellation && typeof body.cancellation === "object"
        ? (body.cancellation as AdminOrderRecord["cancellation"])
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
  if (before) {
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

  const dir = path.join(ORDERS_DIR, folder);
  for (const file of uploads) {
    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: `${file.name} exceeds 20 MB limit.` }, { status: 400 });
    }
    const clean = safeFileName(file.name);
    const buf = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(dir, clean), buf);
  }

  // Auto-advance new / deposit_paid orders to proof_sent as soon as a proof file is uploaded
  let autoAdvancedToProof = false;
  if (existing.status === "new" || existing.status === "deposit_paid") {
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

