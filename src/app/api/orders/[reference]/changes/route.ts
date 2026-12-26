import { NextResponse } from "next/server";
import { awaitingApproval, openOrder } from "@/lib/account/customerOrder";
import { audit } from "@/lib/admin/audit";
import { patchOrderFile } from "@/lib/admin/store";
import { cleanText } from "@/lib/orderItems";
import { clientKey, rateLimit } from "@/lib/ratelimit";
import { emailWorkshop } from "@/lib/workshopEmail";

export const runtime = "nodejs";

/** The customer asks for something to be different on their proof. */
export async function POST(request: Request, context: { params: Promise<{ reference: string }> }) {
  const limited = await rateLimit(`proof:${clientKey(request)}`, 30, 60 * 60 * 1000);
  if (!limited.allowed) {
    return NextResponse.json({ error: "Please try again in a little while." }, { status: 429 });
  }
  const { reference } = await context.params;
  const body = (await request.json().catch(() => null)) as { key?: unknown; message?: unknown } | null;
  const access = await openOrder(reference, typeof body?.key === "string" ? body.key : undefined);
  if (!access?.key) {
    return NextResponse.json({ error: "We couldn't open that order. Please use the link we gave you." }, { status: 404 });
  }
  const message = cleanText(body?.message, 2000);
  if (!message) return NextResponse.json({ error: "Please tell us what to change." }, { status: 400 });
  if (!awaitingApproval(access.record)) {
    return NextResponse.json(
      { error: "This order isn't waiting on a proof right now. Please email us and we'll help." },
      { status: 409 },
    );
  }

  const at = new Date().toISOString();
  const updated = await patchOrderFile(access.folder, (raw) => ({
    changeRequests: [...(Array.isArray(raw.changeRequests) ? raw.changeRequests : []), { at, message }].slice(-50),
  }));
  if (!updated) {
    return NextResponse.json({ error: "We couldn't save that. Please email us instead." }, { status: 500 });
  }
  await audit({ action: "order.proof.change_request", target: access.folder, detail: message.slice(0, 200) });
  await emailWorkshop(
    `Change asked for: ${access.record.reference}`,
    `${access.record.customerName} asked for a change on ${access.record.reference}:\n\n${message}`,
  );
  return NextResponse.json({ at, message });
}
