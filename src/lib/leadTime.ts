/**
 * Honest delivery estimates, built from the published timeline:
 * proof within 1 day, 2–3 business days engraving after approval,
 * 2–4 business days in transit. Nothing here promises a date the
 * workshop hasn't already committed to on the Shipping page.
 */

const PROOF_DAYS = 1;
const ENGRAVE_MIN = 2;
const ENGRAVE_MAX = 3;
const TRANSIT_MIN = 2;
const TRANSIT_MAX = 4;

/** Days the workshop is closed, beyond weekends. */
const HOLIDAYS = new Set([
  "2026-12-24",
  "2026-12-25",
  "2026-12-31",
  "2027-01-01",
]);

function iso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isBusinessDay(date: Date): boolean {
  const day = date.getUTCDay();
  if (day === 0 || day === 6) return false;
  return !HOLIDAYS.has(iso(date));
}

export function addBusinessDays(from: Date, days: number): Date {
  const out = new Date(from.getTime());
  let left = days;
  while (left > 0) {
    out.setUTCDate(out.getUTCDate() + 1);
    if (isBusinessDay(out)) left -= 1;
  }
  return out;
}

export interface ArrivalWindow {
  earliest: Date;
  latest: Date;
  /** True when the customer approves their proof promptly. */
  assumesPromptApproval: true;
}

export function estimateArrival(orderedAt: Date = new Date()): ArrivalWindow {
  const approved = addBusinessDays(orderedAt, PROOF_DAYS);
  return {
    earliest: addBusinessDays(approved, ENGRAVE_MIN + TRANSIT_MIN),
    latest: addBusinessDays(approved, ENGRAVE_MAX + TRANSIT_MAX),
    assumesPromptApproval: true,
  };
}

const FMT: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" };

export function formatArrival(window: ArrivalWindow, locale = "en-US"): string {
  const a = window.earliest.toLocaleDateString(locale, { ...FMT, timeZone: "UTC" });
  const b = window.latest.toLocaleDateString(locale, { ...FMT, timeZone: "UTC" });
  return a === b ? a : `${a} – ${b}`;
}

export interface DatedOccasion {
  label: string;
  date: string;
}

/** Occasions worth warning about, in date order. */
const OCCASIONS: DatedOccasion[] = [
  { label: "Christmas", date: "2026-12-25" },
  { label: "Valentine's Day", date: "2027-02-14" },
  { label: "Mother's Day", date: "2027-05-09" },
];

export interface OccasionStatus {
  occasion: DatedOccasion;
  /** Last day to order and still arrive in time, on the slower estimate. */
  cutoff: Date;
  makesIt: boolean;
  daysLeft: number;
}

/**
 * Whether an order placed now still lands before the next occasion, judged on
 * the slower end of the window — we would rather under-promise.
 */
export function nextOccasion(now: Date = new Date()): OccasionStatus | null {
  for (const occasion of OCCASIONS) {
    const target = new Date(`${occasion.date}T00:00:00Z`);
    if (target.getTime() < now.getTime()) continue;

    const { latest } = estimateArrival(now);
    const makesIt = latest.getTime() <= target.getTime();

    // Step back from the occasion; the first day whose slower estimate still
    // lands in time is the last day someone can safely order.
    let cutoff = new Date(target.getTime());
    for (let i = 0; i < 60; i += 1) {
      if (estimateArrival(cutoff).latest.getTime() <= target.getTime()) break;
      cutoff.setUTCDate(cutoff.getUTCDate() - 1);
    }

    const daysLeft = Math.ceil((target.getTime() - now.getTime()) / 86_400_000);
    return { occasion, cutoff, makesIt, daysLeft };
  }
  return null;
}
