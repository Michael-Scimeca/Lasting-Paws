import { NextResponse } from "next/server";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { listAdminOrders } from "@/lib/admin/store";
import { customersToCsv, ordersToCsv } from "@/lib/admin/retention";
import { summarizeByMonth } from "@/lib/tax";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Exports you can run yourself, without a developer. One of the few things
 * that turns "the server died" from a catastrophe into an afternoon.
 */
export async function GET(request: Request) {
  const denied = await assertAdminApi();
  if (denied) return denied;

  const kind = new URL(request.url).searchParams.get("kind") ?? "orders";
  const orders = await listAdminOrders();
  const stamp = new Date().toISOString().slice(0, 10);

  let body: string;
  let filename: string;

  if (kind === "customers") {
    body = customersToCsv(orders);
    filename = `lasting-paws-customers-${stamp}.csv`;
  } else if (kind === "tax") {
    const months = summarizeByMonth(orders);
    const cols = [
      "period", "orders", "grossReceipts", "nontaxableShipping", "outOfStateSales",
      "taxableReceipts", "taxDue", "receivedThisPeriod", "taxOnReceipts",
    ];
    body = [
      cols.join(","),
      ...months.map((m) =>
        [m.label, m.orders, m.grossReceipts, m.nontaxableShipping, m.outOfStateSales,
         m.taxableReceipts, m.taxDue, m.receivedThisPeriod, m.taxOnReceipts].join(","),
      ),
    ].join("\n");
    filename = `lasting-paws-sales-tax-${stamp}.csv`;
  } else {
    body = ordersToCsv(orders);
    filename = `lasting-paws-orders-${stamp}.csv`;
  }

  await audit({ action: "export.run", target: kind, detail: `${orders.length} orders exported` });

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
