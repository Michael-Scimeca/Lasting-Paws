/**
 * Illinois sales tax rates for the Schaumburg workshop.
 *
 * On their own so checkout can quote tax without loading the tax report. The
 * reasoning about which sales are taxed is in tax.ts.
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
