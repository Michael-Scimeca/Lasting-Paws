import type { AdminOrderRecord, DepositPaymentStatus, OrderWorkflowStatus } from "./store";

/**
 * What else changes when one thing on an order changes.
 *
 * Marking an order shipped also dates it, a payment also starts the clock, and
 * reopening a cancelled order also takes the cancellation off. Pure, so the
 * admin and the customer's own approval go through the same rules.
 */
export interface OrderChange {
  status?: OrderWorkflowStatus;
  depositStatus?: DepositPaymentStatus;
  trackingNumber?: string;
  balanceDue?: number;
  clockStartedAt?: string;
  shippedAt?: string | null;
  cancellation?: AdminOrderRecord["cancellation"] | null;
}

export interface OrderProgress extends OrderChange {
  depositPaidAt?: string | null;
  balancePaidAt?: string | null;
}

/** States in which the deposit is in our hands. */
const DEPOSIT_IN = new Set<DepositPaymentStatus>(["deposit_paid", "balance_due", "paid_in_full"]);
/** Payment states an ordinary step in the workshop must not overwrite. */
const EXCEPTIONS = new Set<DepositPaymentStatus>([
  "refunded", "partially_refunded", "fee_retained", "disputed",
]);

export function progressOrder(
  before: AdminOrderRecord,
  change: OrderChange,
  now: string,
  /** The operator is setting each field by hand. Only payment dates follow. */
  manual = false,
): OrderProgress {
  const next: OrderProgress = { ...change };
  const owed = Math.max(0, Math.round((before.total - before.depositAmount) * 100) / 100);

  const reopening =
    before.status === "cancelled" && change.status !== undefined && change.status !== "cancelled";
  if (reopening) {
    next.cancellation = null;
    if (change.depositStatus === undefined && EXCEPTIONS.has(before.depositStatus)) {
      // Money that went back is no longer paid. If none did, the order returns
      // to where it stood before it was cancelled.
      const refunded = (before.cancellation?.refundAmount ?? 0) > 0;
      next.depositStatus = refunded
        ? "deposit_pending"
        : (before.cancellation?.previousDepositStatus ?? "deposit_pending");
    }
  }
  if (change.status === "cancelled" && before.status !== "cancelled" && next.cancellation) {
    next.cancellation = { ...next.cancellation, previousDepositStatus: before.depositStatus };
  }

  const status = () => next.status ?? before.status;
  const payment = () => next.depositStatus ?? before.depositStatus;

  if (!manual) {
    const trackingAdded =
      Boolean(change.trackingNumber) && change.trackingNumber !== (before.trackingNumber ?? "");
    if (trackingAdded && status() !== "completed" && status() !== "cancelled") next.status = "shipped";

    // A deposit that never came in stays "pending" whatever the workshop does.
    // Moving it along with the work is how unpaid pieces came to look paid.
    const shippedNow = status() === "shipped" || status() === "completed";
    if (shippedNow) {
      if (DEPOSIT_IN.has(payment()) && payment() !== "paid_in_full") next.depositStatus = "paid_in_full";
    } else if (["approved", "engraving", "ready_pickup"].includes(status()) && payment() === "deposit_paid") {
      next.depositStatus = owed > 0 ? "balance_due" : "paid_in_full";
    }

    if (status() === "new" && DEPOSIT_IN.has(payment())) next.status = "deposit_paid";
    if ((payment() === "refunded" || payment() === "fee_retained") && !reopening) next.status = "cancelled";

    if (shippedNow && !before.shippedAt && next.shippedAt === undefined) next.shippedAt = now;
    if (!shippedNow && change.status !== undefined && change.status !== "cancelled" && before.shippedAt) {
      next.shippedAt = null;
    }

    const underWay = ["approved", "engraving", "ready_pickup", "shipped", "completed"].includes(status());
    if (underWay && DEPOSIT_IN.has(payment()) && !before.clockStartedAt && !next.clockStartedAt) {
      next.clockStartedAt = now;
    }
  }

  // When the money came in, which is the month its tax belongs to.
  if (next.depositStatus !== undefined && next.depositStatus !== before.depositStatus) {
    const p = next.depositStatus;
    if (p === "paid_in_full") {
      if (!before.depositPaidAt) next.depositPaidAt = now;
      if (owed > 0 && !before.balancePaidAt) next.balancePaidAt = now;
      if (change.balanceDue === undefined) next.balanceDue = 0;
    } else if (p === "deposit_paid" || p === "balance_due") {
      if (!before.depositPaidAt) next.depositPaidAt = now;
      next.balancePaidAt = null;
      if (change.balanceDue === undefined) next.balanceDue = owed;
    } else if (p === "deposit_pending") {
      next.depositPaidAt = null;
      next.balancePaidAt = null;
      if (change.balanceDue === undefined) next.balanceDue = owed;
    }
  }
  return next;
}
