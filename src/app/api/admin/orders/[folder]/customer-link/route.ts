import { NextResponse } from "next/server";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { ensureCustomerKey, readAdminOrder } from "@/lib/admin/store";
import { publicOrigin } from "@/lib/publicOrigin";

export const runtime = "nodejs";

/** The customer's private link to their order, to send with a proof. */
export async function POST(request: Request, context: { params: Promise<{ folder: string }> }) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const { folder } = await context.params;
  const order = await readAdminOrder(folder);
  const key = order && (await ensureCustomerKey(folder));
  if (!order || !key) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  await audit({ action: "order.customer_link", target: folder });
  const path = `/account/orders/${encodeURIComponent(order.reference)}?key=${encodeURIComponent(key)}`;
  return NextResponse.json({ url: publicOrigin(request) + path });
}
