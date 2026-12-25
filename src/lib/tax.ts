import type { AdminOrderRecord } from "./admin/store";
import { stateCode } from "@/data/usStates";
import { rateOn } from "./taxRates";

/**
 * Illinois sales tax for a retailer selling from a Schaumburg location.
 *
 * Sourcing: an Illinois retailer shipping from Illinois inventory uses ORIGIN
 * sourcing — the rate at the selling location, not the buyer's address
 * (IDOR Publication 113; 86 Ill. Adm. Code 131.155). Destination sourcing
 * applies to Illinois retailers shipping from OUTSIDE Illinois, which is not
 * this business unless fulfilment moves out of state.
 *
 * Deposits: 86 Ill. Adm. Code 130.430 says that where the buyer has made a
 * binding commitment and the goods are identified to the contract, any payment
 * on the purchase price is included in the measure of tax AT THE TIME OF
 * PAYMENT. Refunds are deducted on the return for the period in which the
 * refund is made (130.430(b)).
 *
 * OPEN QUESTION: whether a custom piece that has not been made yet is
 * "identified to the contract" when the deposit is taken. IDOR's GIL
 * ST 10-0035 on custom furniture deposits supports collecting at deposit time,
 * and collecting is the conservative error. Confirm with a CPA, or request a
 * binding Private Letter Ruling (2 Ill. Adm. Code 1200.110).
 */

export { RATE_TABLE, rateOn, type RatePeriod } from "./taxRates";

export interface OrderTax {
  /** Is this sale subject to Illinois Retailers' Occupation Tax? */
  taxable: boolean;
  exemptReason?: string;
  rate: number;
  rateNote: string;
  rateFrom: string;
  components: { state: number; county: number; municipal: number; transit: number };
  /** Goods only. */
  taxableBase: number;
  shippingCost: number;
  shippingTaxable: boolean;
  shippingReason: string;
  taxOnGoods: number;
  taxOnShipping: number;
  totalTax: number;
  /** Split across the two payments, since tax follows receipts. */
  taxDueOnDeposit: number;
  taxDueOnBalance: number;
  /** True when the order ships outside Illinois. */
  outOfState: boolean;
  destinationState: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** What the goods sold for, after a clinic discount. */
function goodsSold(order: AdminOrderRecord): number {
  return Math.max(0, round2((order.subtotal || 0) - (order.discountAmount || 0)));
}

/** The month a moment falls in, in the shop's own time zone. */
function shopMonth(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
  })
    .format(d)
    .slice(0, 7);
}

/**
 * Each payment taken on an order and when it was recorded.
 *
 * Orders from before payment dates were kept fall back to the day the order
 * came in for the deposit, and the day it shipped for the balance.
 */
export function paymentsOn(order: AdminOrderRecord): { kind: "deposit" | "balance"; at: string; amount: number }[] {
  const s = order.depositStatus;
  const kept = s === "partially_refunded" || s === "disputed";
  const depositIn =
    s === "deposit_paid" || s === "balance_due" || s === "paid_in_full" || (kept && Boolean(order.depositPaidAt));
  const balanceIn = s === "paid_in_full" || (kept && Boolean(order.balancePaidAt));
  const deposit = Math.min(order.total, order.depositAmount || 0);
  const balance = round2(order.total - deposit);
  const out: ReturnType<typeof paymentsOn> = [];
  if (depositIn && deposit > 0) {
    out.push({ kind: "deposit", at: order.depositPaidAt ?? order.receivedAt, amount: deposit });
  }
  if (balanceIn && balance > 0) {
    out.push({
      kind: "balance",
      at: order.balancePaidAt ?? order.shippedAt ?? order.updatedAt ?? order.receivedAt,
      amount: balance,
    });
  }
  return out;
}

export function taxForOrder(order: AdminOrderRecord): OrderTax {
  const r = rateOn(order.receivedAt || new Date().toISOString());
  // "Illinois" typed out in full used to read as another state. Anything that
  // is not a state at all is shown as written and taxed, the cautious way.
  const code = stateCode(order.state || "");
  const destinationState = code || (order.state || "").trim();
  const outOfState = order.fulfillment === "ship" && code !== "" && code !== "IL";

  // Shipping is nontaxable only when it is separately stated, the customer had
  // a real alternative (Schaumburg pickup is offered on every order), and the
  // charge does not exceed actual cost — 86 Ill. Adm. Code 130.415.
  const shippingCost = order.shippingCost || 0;
  const shippingTaxable = false;
  const shippingReason =
    shippingCost === 0
      ? "No shipping charged."
      : "Separately stated, pickup offered as a real alternative, charged at cost — 130.415.";

  const taxableBase = goodsSold(order);

  if (outOfState) {
    return {
      taxable: false,
      exemptReason: `Delivered to ${destinationState} — outside Illinois ROT.`,
      rate: 0,
      rateNote: r.note,
      rateFrom: r.from,
      components: { state: 0, county: 0, municipal: 0, transit: 0 },
      taxableBase,
      shippingCost,
      shippingTaxable: false,
      shippingReason: "Out-of-state delivery.",
      taxOnGoods: 0,
      taxOnShipping: 0,
      totalTax: 0,
      taxDueOnDeposit: 0,
      taxDueOnBalance: 0,
      outOfState: true,
      destinationState,
    };
  }

  const taxOnGoods = round2((taxableBase * r.combined) / 100);
  const taxOnShipping = shippingTaxable ? round2((shippingCost * r.combined) / 100) : 0;
  // What the customer was charged, on orders that charged it. Older orders
  // were not charged tax, and show what is owed on them.
  const totalTax = order.taxAmount ?? round2(taxOnGoods + taxOnShipping);

  // Tax follows the money: it is reported as each payment comes in, in
  // proportion to the share of the order that payment represents.
  const depositShare = order.total > 0 ? (order.depositAmount || 0) / order.total : 0;
  const taxDueOnDeposit = round2(totalTax * Math.min(1, Math.max(0, depositShare)));

  return {
    taxable: true,
    rate: r.combined,
    rateNote: r.note,
    rateFrom: r.from,
    components: {
      state: r.state,
      county: r.county,
      municipal: r.municipal,
      transit: r.transit,
    },
    taxableBase,
    shippingCost,
    shippingTaxable,
    shippingReason,
    taxOnGoods,
    taxOnShipping,
    totalTax,
    taxDueOnDeposit,
    taxDueOnBalance: round2(totalTax - taxDueOnDeposit),
    outOfState: false,
    destinationState: destinationState || "IL",
  };
}

export interface TaxPeriodSummary {
  label: string;
  orders: number;
  grossReceipts: number;
  nontaxableShipping: number;
  outOfStateSales: number;
  taxableReceipts: number;
  taxDue: number;
  /** Receipts actually banked this period (deposits + balances marked paid). */
  receivedThisPeriod: number;
  taxOnReceipts: number;
}

/** Groups orders by calendar month — the ST-1 filing period for most filers. */
export function summarizeByMonth(orders: AdminOrderRecord[]): TaxPeriodSummary[] {
  const buckets = new Map<string, TaxPeriodSummary>();
  const bucket = (key: string): TaxPeriodSummary => {
    let b = buckets.get(key);
    if (!b) {
      b = {
        label: key,
        orders: 0,
        grossReceipts: 0,
        nontaxableShipping: 0,
        outOfStateSales: 0,
        taxableReceipts: 0,
        taxDue: 0,
        receivedThisPeriod: 0,
        taxOnReceipts: 0,
      };
      buckets.set(key, b);
    }
    return b;
  };

  for (const o of orders) {
    if (o.status === "cancelled") continue;
    const key = shopMonth(o.receivedAt);
    if (!key) continue;
    const t = taxForOrder(o);
    const b = bucket(key);

    b.orders += 1;
    b.grossReceipts += t.taxableBase + t.shippingCost;
    if (!t.shippingTaxable) b.nontaxableShipping += t.shippingCost;
    if (t.outOfState) b.outOfStateSales += t.taxableBase;
    else b.taxableReceipts += t.taxableBase;
    b.taxDue += t.totalTax;

    // Money is counted in the month it arrived, which for a balance is often
    // not the month the order did.
    for (const p of paymentsOn(o)) {
      const paidIn = bucket(shopMonth(p.at) || key);
      paidIn.receivedThisPeriod += p.amount;
      paidIn.taxOnReceipts += p.kind === "deposit" ? t.taxDueOnDeposit : t.taxDueOnBalance;
    }
  }

  return [...buckets.values()]
    .map((b) => ({
      ...b,
      grossReceipts: round2(b.grossReceipts),
      nontaxableShipping: round2(b.nontaxableShipping),
      outOfStateSales: round2(b.outOfStateSales),
      taxableReceipts: round2(b.taxableReceipts),
      taxDue: round2(b.taxDue),
      receivedThisPeriod: round2(b.receivedThisPeriod),
      taxOnReceipts: round2(b.taxOnReceipts),
    }))
    .sort((a, b) => b.label.localeCompare(a.label));
}

/** Totals by destination state, to evidence the out-of-state exemption. */
export function summarizeByState(orders: AdminOrderRecord[]) {
  const map = new Map<string, { state: string; orders: number; sales: number }>();
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    const st =
      o.fulfillment === "pickup" ? "IL (pickup)" : stateCode(o.state) || (o.state || "—").toUpperCase();
    const row = map.get(st) ?? { state: st, orders: 0, sales: 0 };
    row.orders += 1;
    row.sales += goodsSold(o) + (o.shippingCost || 0);
    map.set(st, row);
  }
  return [...map.values()]
    .map((r) => ({ ...r, sales: round2(r.sales) }))
    .sort((a, b) => b.sales - a.sales);
}
