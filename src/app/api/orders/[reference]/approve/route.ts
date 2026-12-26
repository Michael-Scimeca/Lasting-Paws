import { NextResponse } from "next/server";
import { awaitingApproval, openOrder, visibleFiles } from "@/lib/account/customerOrder";
import { audit } from "@/lib/admin/audit";
import { progressOrder } from "@/lib/admin/orderProgress";
import { patchOrderFile } from "@/lib/admin/store";
import { clientIpFrom } from "@/lib/clientIp";
import { clientKey, rateLimit } from "@/lib/ratelimit";
import { emailWorkshop } from "@/lib/workshopEmail";

export const runtime = "nodejs";

/**
 * The customer says yes to their proof.
 *
 * What they approved is kept by file name with the time and address, because
 * this is the moment a memorial stops being changeable and the record of what
 * was agreed has to outlast anyone's memory of it.
 */
export async function POST(request: Request, context: { params: Promise<{ reference: string }> }) {
  const limited = await rateLimit(`proof:${clientKey(request)}`, 30, 60 * 60 * 1000);
  if (!limited.allowed) {
    return NextResponse.json({ error: "Please try again in a little while." }, { status: 429 });
  }
  const { reference } = await context.params;
  const body = (await request.json().catch(() => null)) as { key?: unknown; confirmed?: unknown } | null;
  const access = await openOrder(reference, typeof body?.key === "string" ? body.key : undefined);
  // The key itself, not an admin looking at the page: only the customer can
  // approve. The workshop has its own button for a yes given by phone.
  if (!access?.key) {
    return NextResponse.json({ error: "We couldn't open that order. Please use the link we gave you." }, { status: 404 });
  }
  if (body?.confirmed !== true) {
    return NextResponse.json({ error: "Please tick the box to say you've checked it." }, { status: 400 });
  }
  if (access.record.proofApproval) return NextResponse.json({ approvedAt: access.record.proofApproval.at });
  if (!awaitingApproval(access.record)) {
    return NextResponse.json({ error: "There isn't a proof waiting for your approval right now." }, { status: 409 });
  }

  const at = new Date().toISOString();
  const files = visibleFiles(access.record).proofs.map((f) => f.name);
  const updated = await patchOrderFile(access.folder, (raw) => {
    if (raw.proofApproval) return null;
    return {
      ...progressOrder(access.record, { status: "approved" }, at),
      proofApproval: { at, ip: clientIpFrom(request.headers), files },
    };
  });
  if (!updated) {
    return NextResponse.json({ error: "We couldn't save that. Please try again, or email us." }, { status: 500 });
  }
  await audit({
    action: "order.proof.approved",
    target: access.folder,
    from: access.record.status,
    to: "approved",
    detail: files.length ? `customer approved ${files.join(", ")}` : "customer approved the emailed proof",
  });
  await emailWorkshop(
    `Proof approved: ${access.record.reference}`,
    `${access.record.customerName} approved the proof for ${access.record.reference}.` +
      (files.length ? `\n\nApproved files: ${files.join(", ")}` : ""),
  );
  return NextResponse.json({ approvedAt: updated.proofApproval?.at ?? at });
}
