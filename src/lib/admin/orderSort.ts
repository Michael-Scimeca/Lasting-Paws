import type { AdminOrderRecord } from "@/lib/admin/store";
import { morrStateFor } from "@/lib/morr";

/**
 * The order the workshop queue is read in.
 *
 * A list sorted by arrival hides the one that is late, which is the only
 * ordering mistake here that costs money: under the Mail Order Rule a missed
 * ship date without a delay notice turns into a full refund. So the rule is
 * what runs out first, not what arrived first.
 *
 *   1. Past the promised ship date — most overdue at the top.
 *   2. Still running — nearest ship-by date first.
 *   3. No clock yet (nothing promised, or files still missing).
 *   4. Shipped and cancelled — nothing left to do, so last.
 *
 * Ties break on the oldest order, so a steady queue keeps a stable order
 * rather than reshuffling under the cursor.
 */
export function shipByRank(order: AdminOrderRecord, now = new Date()): number {
  const m = morrStateFor(order, now);
  if (m.risk === "overdue") return -100000 + (m.daysRemaining ?? 0);
  if (m.risk === "shipped" || m.risk === "cancelled") return 100000;
  if (m.daysRemaining === null) return 1000;
  return m.daysRemaining;
}

export function sortByUrgency(orders: AdminOrderRecord[], now = new Date()): AdminOrderRecord[] {
  return [...orders].sort((a, b) => {
    const d = shipByRank(a, now) - shipByRank(b, now);
    if (d !== 0) return d;
    return (a.receivedAt ?? "").localeCompare(b.receivedAt ?? "");
  });
}
