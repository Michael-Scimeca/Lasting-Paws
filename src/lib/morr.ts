import type { AdminOrderRecord } from "./admin/store";

/**
 * FTC Mail, Internet, or Telephone Order Merchandise Rule (16 CFR 435).
 *
 * The clock starts on a "properly completed order": you have payment (a
 * deposit counts as partial payment) AND all the information you need to fill
 * the order — here, the customer's files and engraving text. From that moment
 * you must ship by the date you promised, or within 30 days if you promised
 * nothing.
 *
 * If you cannot ship on time you must send a delay option notice BEFORE the
 * promised date. It gives a new date, offers cancellation with a full refund
 * at your expense, and states what silence means: for a delay of 30 days or
 * less, silence counts as consent; for a longer or indefinite delay, the order
 * cancels unless the customer agrees.
 *
 * Refunds are due within 7 WORKING days, must include shipping, and cannot be
 * replaced with store credit. This overrides "non-refundable deposit" wording:
 * miss your promised date without consent and the deposit must come back.
 */

export const DEFAULT_WINDOW_DAYS = 30;
export const REFUND_WORKING_DAYS = 7;

export interface DelayNotice {
  sentAt: string;
  newShipBy: string;
  response?: "consented" | "cancelled" | "no_response";
}

/** Fields the Mail Order Rule needs, stored on each order. */
export interface MorrFields {
  /** When you had both payment and every file/detail needed. Starts the clock. */
  clockStartedAt?: string;
  /** What you told the customer. Blank means the 30-day default applies. */
  promisedShipBy?: string;
  delayNotices?: DelayNotice[];
  shippedAt?: string;
}

export type MorrRisk = "not_started" | "on_track" | "due_soon" | "overdue" | "shipped" | "cancelled";

export interface MorrState {
  risk: MorrRisk;
  /** The date you are obliged to ship by, after any consented delay. */
  shipBy: string | null;
  daysRemaining: number | null;
  clockStarted: boolean;
  /** Plain-language next action. */
  message: string;
  /** True when a delay notice must go out before the deadline passes. */
  needsDelayNotice: boolean;
  noticesSent: number;
}

const DAY = 24 * 60 * 60 * 1000;

function addDays(iso: string, days: number): string {
  return new Date(new Date(iso).getTime() + days * DAY).toISOString();
}

export function morrStateFor(
  order: AdminOrderRecord & MorrFields,
  now = new Date(),
): MorrState {
  if (order.status === "cancelled") {
    return {
      risk: "cancelled",
      shipBy: null,
      daysRemaining: null,
      clockStarted: false,
      message: "Cancelled.",
      needsDelayNotice: false,
      noticesSent: order.delayNotices?.length ?? 0,
    };
  }

  const notices = order.delayNotices ?? [];
  const shipped =
    order.shippedAt ||
    (order.status === "shipped" || order.status === "completed" ? order.updatedAt : undefined);

  // The clock starts only once there is a payment AND the customer's files.
  // "Balance due" means the deposit is in and the rest is still owed.
  const paid =
    order.depositStatus === "deposit_paid" ||
    order.depositStatus === "balance_due" ||
    order.depositStatus === "paid_in_full";
  const hasFiles = (order.files?.length ?? 0) > 0;
  const clockStartedAt =
    order.clockStartedAt || (paid && hasFiles ? (order.depositPaidAt ?? order.receivedAt) : undefined);

  if (!clockStartedAt) {
    return {
      risk: "not_started",
      shipBy: null,
      daysRemaining: null,
      clockStarted: false,
      message: !paid
        ? "Clock not running — no deposit received yet."
        : "Clock not running — still waiting on the customer's files.",
      needsDelayNotice: false,
      noticesSent: notices.length,
    };
  }

  // A consented delay notice moves the deadline; otherwise it is the promised
  // date, or 30 days from the properly completed order.
  const consented = notices.filter((n) => n.response === "consented" || n.response === "no_response");
  const latestConsented = consented.length
    ? consented.map((n) => n.newShipBy).sort().slice(-1)[0]
    : null;
  const shipBy =
    latestConsented || order.promisedShipBy || addDays(clockStartedAt, DEFAULT_WINDOW_DAYS);

  if (shipped) {
    return {
      risk: "shipped",
      shipBy,
      daysRemaining: null,
      clockStarted: true,
      message: `Shipped ${new Date(shipped).toLocaleDateString("en-US")}.`,
      needsDelayNotice: false,
      noticesSent: notices.length,
    };
  }

  // Whole days left. The last one reads "due today".
  const daysRemaining = Math.floor((new Date(shipBy).getTime() - now.getTime()) / DAY);
  const days = (n: number) => (n === 1 ? "1 day" : `${n} days`);
  const noticed = notices.length > 0;

  if (daysRemaining < 0) {
    // Whole days late: 5.2 days is 5, not 6.
    const late = Math.floor((now.getTime() - new Date(shipBy).getTime()) / DAY);
    const lateBy = late === 0 ? "less than a day" : days(late);
    return {
      risk: "overdue",
      shipBy,
      daysRemaining: -late,
      clockStarted: true,
      message: noticed
        ? `Past the new ship date by ${lateBy}. Another delay needs the customer's yes, or ` +
          "refund in full within 7 working days."
        : `Past the promised ship date by ${lateBy} with no delay notice on ` +
          "file. Send one now, or refund in full within 7 working days.",
      needsDelayNotice: true,
      noticesSent: notices.length,
    };
  }

  if (daysRemaining <= 7) {
    return {
      risk: "due_soon",
      shipBy,
      daysRemaining,
      clockStarted: true,
      message:
        `${daysRemaining === 0 ? "Due today" : `Due in ${days(daysRemaining)}`}. If it will not make it, the ` +
        "delay notice has to go out BEFORE the deadline, not after.",
      needsDelayNotice: order.status !== "engraving" && order.status !== "ready_pickup",
      noticesSent: notices.length,
    };
  }

  return {
    risk: "on_track",
    shipBy,
    daysRemaining,
    clockStarted: true,
    message: `Due in ${days(daysRemaining)}.`,
    needsDelayNotice: false,
    noticesSent: notices.length,
  };
}

/** Adds working days, skipping weekends. Used for the 7-working-day refund. */
export function refundDueBy(fromISO: string): string {
  const d = new Date(fromISO);
  let added = 0;
  while (added < REFUND_WORKING_DAYS) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return d.toISOString();
}

export const RISK_LABEL: Record<MorrRisk, string> = {
  not_started: "Clock not running",
  on_track: "On track",
  due_soon: "Due soon",
  overdue: "Overdue",
  shipped: "Shipped",
  cancelled: "Cancelled",
};
