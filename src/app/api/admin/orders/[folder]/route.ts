import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import {
  deleteAdminOrder,
  isSafeSegment,
  ORDERS_DIR,
  readAdminOrder,
  updateAdminOrder,
  type DepositPaymentStatus,
  type OrderWorkflowStatus,
} from "@/lib/admin/store";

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

  const updated = await updateAdminOrder(folder, {
    status: typeof body.status === "string" ? (body.status as OrderWorkflowStatus) : undefined,
    depositStatus:
      typeof body.depositStatus === "string"
        ? (body.depositStatus as DepositPaymentStatus)
        : undefined,
    trackingNumber:
      typeof body.trackingNumber === "string" ? body.trackingNumber.trim() : undefined,
    adminNotes: typeof body.adminNotes === "string" ? body.adminNotes : undefined,
    depositAmount:
      typeof body.depositAmount === "number" && Number.isFinite(body.depositAmount)
        ? body.depositAmount
        : undefined,
    balanceDue:
      typeof body.balanceDue === "number" && Number.isFinite(body.balanceDue)
        ? body.balanceDue
        : undefined,
  });

  if (!updated) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order: updated });
}

/** Upload proof files or reference photos directly into an order folder from Admin. */
export async function POST(
  request: Request,
  context: { params: Promise<{ folder: string }> },
) {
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

  const refreshed = await readAdminOrder(folder);
  return NextResponse.json({ order: refreshed });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ folder: string }> },
) {
  const { folder } = await context.params;
  const ok = await deleteAdminOrder(folder);
  if (!ok) {
    return NextResponse.json({ error: "Could not delete order." }, { status: 400 });
  }
  return NextResponse.json({ deleted: true, folder });
}

