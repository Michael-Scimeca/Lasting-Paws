import type { AdminOrderRecord } from "./admin/store";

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

export interface RatePeriod {
  /** Inclusive start date, ISO. */
  from: string;
  state: number;
  county: number;
  municipal: number;
  transit: number;
  note: string;
}

/**
 * Effective-dated so historic orders keep the rate that applied when they were
 * taken. Never overwrite a row — add a new one.
 *
 * Verify your exact address in the MyTax Illinois Tax Rate Finder: some
 * addresses with a Schaumburg mailing name sit in a different county or
 * transit district.
 */
export const RATE_TABLE: RatePeriod[] = [
  {
    from: "2000-01-01",
    state: 6.25,
    county: 1.75,
    municipal: 1.0,
    transit: 1.0,
    note: "Schaumburg combined 10.00% (RTA at 1.00%).",
  },
  {
    from: "2026-08-01",
    state: 6.25,
    county: 1.75,
    municipal: 1.0,
    transit: 1.25,
    note: "NITA (formerly RTA) rose from 1.00% to 1.25% — IDOR Bulletin FY 2026-34.",
  },
];

export function rateOn(dateISO: string): RatePeriod & { combined: number } {
  const d = dateISO.slice(0, 10);
  let chosen = RATE_TABLE[0];
  for (const p of RATE_TABLE) if (p.from <= d) chosen = p;
  return {
    ...chosen,
    combined: chosen.state + chosen.county + chosen.municipal + chosen.transit,
  };
}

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

export function taxForOrder(order: AdminOrderRecord): OrderTax {
  const r = rateOn(order.receivedAt || new Date().toISOString());
  const destinationState = (order.state || "").trim().toUpperCase();
  const outOfState = order.fulfillment === "ship" && destinationState !== "" && destinationState !== "IL";

  // Shipping is nontaxable only when it is separately stated, the customer had
  // a real alternative (Schaumburg pickup is offered on every order), and the
  // charge does not exceed actual cost — 86 Ill. Adm. Code 130.415.
  const shippingCost = order.shippingCost || 0;
  const shippingTaxable = false;
  const shippingReason =
    shippingCost === 0
      ? "No shipping charged."
      : "Separately stated, pickup offered as a real alternative, charged at cost — 130.415.";

  const taxableBase = order.subtotal || 0;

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
  const totalTax = round2(taxOnGoods + taxOnShipping);

  // Tax follows the money: it is reported as each payment comes in, in
  // proportion to the share of the order that payment represents.
  const orderValue = taxableBase + shippingCost;
  const depositShare = orderValue > 0 ? (order.depositAmount || 0) / orderValue : 0;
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

  for (const o of orders) {
    if (o.status === "cancelled") continue;
    const key = (o.receivedAt || "").slice(0, 7);
    if (!key) continue;
    const t = taxForOrder(o);
    const b =
      buckets.get(key) ??
      ({
        label: key,
        orders: 0,
        grossReceipts: 0,
        nontaxableShipping: 0,
        outOfStateSales: 0,
        taxableReceipts: 0,
        taxDue: 0,
        receivedThisPeriod: 0,
        taxOnReceipts: 0,
      } satisfies TaxPeriodSummary);

    b.orders += 1;
    b.grossReceipts += (o.subtotal || 0) + (o.shippingCost || 0);
    if (!t.shippingTaxable) b.nontaxableShipping += t.shippingCost;
    if (t.outOfState) b.outOfStateSales += o.subtotal || 0;
    else b.taxableReceipts += t.taxableBase;
    b.taxDue += t.totalTax;

    // What was actually received: the deposit once marked paid, the whole
    // order once paid in full.
    const received =
      o.depositStatus === "paid_in_full"
        ? (o.subtotal || 0) + (o.shippingCost || 0)
        : o.depositStatus === "deposit_paid"
          ? o.depositAmount || 0
          : 0;
    b.receivedThisPeriod += received;
    b.taxOnReceipts +=
      o.depositStatus === "paid_in_full"
        ? t.totalTax
        : o.depositStatus === "deposit_paid"
          ? t.taxDueOnDeposit
          : 0;

    buckets.set(key, b);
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
    const st = o.fulfillment === "pickup" ? "IL (pickup)" : (o.state || "—").toUpperCase();
    const row = map.get(st) ?? { state: st, orders: 0, sales: 0 };
    row.orders += 1;
    row.sales += (o.subtotal || 0) + (o.shippingCost || 0);
    map.set(st, row);
  }
  return [...map.values()]
    .map((r) => ({ ...r, sales: round2(r.sales) }))
    .sort((a, b) => b.sales - a.sales);
}
