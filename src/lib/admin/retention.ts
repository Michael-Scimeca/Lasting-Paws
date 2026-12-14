import type { AdminOrderRecord } from "./store";

/**
 * Retention.
 *
 * Two clocks, deliberately separate, so that honouring a deletion request
 * never destroys tax evidence:
 *
 *  - FINANCIAL records (order, payments, tax) are KEPT. Illinois requires
 *    retailers to keep records for 3.5 years after filing, with a $1,000
 *    penalty for a first failure and $3,000 after. The IRS period is 3 years
 *    generally, 6 if income was under-reported by more than 25%, 7 for bad
 *    debt. Seven years covers all of it.
 *
 *  - PERSONAL FILES (uploaded photos, paw prints, proofs) are PURGED. Keeping
 *    fewer files reduces what a breach exposes. 90 days after completion
 *    covers remakes and lost packages; 120 covers the card-dispute window,
 *    which can run from the delivery date.
 *
 * Neither number is a statute. They are business judgement, and the customer
 * should be told in the privacy policy.
 */

export const FINANCIAL_RETENTION_YEARS = 7;
export const FILE_RETENTION_DAYS = 120;

const DAY = 24 * 60 * 60 * 1000;

export interface RetentionState {
  /** When this order's uploaded files become due for purging. */
  filesPurgeDue: string | null;
  filesOverdue: boolean;
  daysUntilPurge: number | null;
  /** When the financial record may be destroyed. */
  financialKeepUntil: string;
  fileCount: number;
}

function completionDate(order: AdminOrderRecord): string | null {
  if (order.status === "completed" || order.status === "shipped" || order.status === "cancelled") {
    return order.shippedAt || order.updatedAt || order.receivedAt;
  }
  return null;
}

export function retentionFor(order: AdminOrderRecord, now = new Date()): RetentionState {
  const done = completionDate(order);
  const financialKeepUntil = new Date(
    new Date(order.receivedAt).getTime() + FINANCIAL_RETENTION_YEARS * 365 * DAY,
  ).toISOString();

  if (!done) {
    return {
      filesPurgeDue: null,
      filesOverdue: false,
      daysUntilPurge: null,
      financialKeepUntil,
      fileCount: order.files?.length ?? 0,
    };
  }

  const due = new Date(new Date(done).getTime() + FILE_RETENTION_DAYS * DAY).toISOString();
  const days = Math.ceil((new Date(due).getTime() - now.getTime()) / DAY);
  return {
    filesPurgeDue: due,
    filesOverdue: days <= 0 && (order.files?.length ?? 0) > 0,
    daysUntilPurge: days,
    financialKeepUntil,
    fileCount: order.files?.length ?? 0,
  };
}

/** Orders whose uploaded files are past the retention window. */
export function purgeDue(orders: AdminOrderRecord[], now = new Date()) {
  return orders
    .map((o) => ({ order: o, state: retentionFor(o, now) }))
    .filter((x) => x.state.filesOverdue)
    .sort((a, b) => (a.state.daysUntilPurge ?? 0) - (b.state.daysUntilPurge ?? 0));
}

function csvCell(v: unknown): string {
  const s = v === undefined || v === null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function ordersToCsv(orders: AdminOrderRecord[]): string {
  const cols = [
    "reference", "receivedAt", "customerName", "email", "phone", "clinic",
    "fulfillment", "address", "city", "state", "zip",
    "subtotal", "shippingCost", "total", "depositAmount", "balanceDue",
    "status", "depositStatus", "trackingNumber", "promisedShipBy", "shippedAt",
    "termsVersion", "fileCount",
  ];
  const rows = orders.map((o) =>
    cols
      .map((c) =>
        c === "fileCount" ? csvCell(o.files?.length ?? 0) : csvCell((o as unknown as Record<string, unknown>)[c]),
      )
      .join(","),
  );
  return [cols.join(","), ...rows].join("\n");
}

/**
 * One row per customer. This is the export to reach for if you ever have to
 * notify people after a breach: Illinois PIPA requires notice without
 * unreasonable delay, and the Attorney General too if more than 500 Illinois
 * residents are affected (815 ILCS 530).
 */
export function customersToCsv(orders: AdminOrderRecord[]): string {
  const byEmail = new Map<string, { name: string; email: string; phone: string; state: string; orders: number; first: string; last: string }>();
  for (const o of orders) {
    const key = (o.email || "").toLowerCase();
    if (!key) continue;
    const row = byEmail.get(key) ?? {
      name: o.customerName,
      email: o.email,
      phone: o.phone,
      state: o.state,
      orders: 0,
      first: o.receivedAt,
      last: o.receivedAt,
    };
    row.orders += 1;
    if (o.receivedAt < row.first) row.first = o.receivedAt;
    if (o.receivedAt > row.last) row.last = o.receivedAt;
    byEmail.set(key, row);
  }
  const cols = ["name", "email", "phone", "state", "orders", "first", "last"];
  const rows = [...byEmail.values()].map((r) =>
    cols.map((c) => csvCell((r as unknown as Record<string, unknown>)[c])).join(","),
  );
  return [cols.join(","), ...rows].join("\n");
}
