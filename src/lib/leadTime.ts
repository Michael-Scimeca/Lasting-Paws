import type { PublicSettings } from "./publicSettings";

/**
 * Honest delivery estimates, worked out from the times in the store settings:
 * the proof, then the production time after approval, then the post. The same
 * settings fill in the Shipping page, so the two cannot promise different dates.
 */

type Times = Pick<PublicSettings, "proofTurnaround" | "productionTurnaround">;

/** Business days in the post. Priority Mail; Express is quicker. */
export const TRANSIT_MIN = 2;
export const TRANSIT_MAX = 4;

/**
 * "5–7 business days" as numbers. Hours count as a day, a week as five. When
 * the setting has no number in it, the usual time stands in.
 */
export function daysIn(text: string, fallback: [number, number]): [number, number] {
  const numbers = (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 0);
  if (numbers.length === 0) return fallback;
  const unit = /hour|hr\b/i.test(text) ? 1 / 24 : /week/i.test(text) ? 5 : 1;
  const days = numbers.slice(0, 2).map((n) => Math.max(1, Math.ceil(n * unit)));
  return [Math.min(...days), Math.max(...days)];
}

const inBusinessDays = (min: number, max: number) =>
  `${min === max ? min : `${min}–${max}`} business days`;

export function transitText(): string {
  return inBusinessDays(TRANSIT_MIN, TRANSIT_MAX);
}

export function approvalToDoor(times: Pick<Times, "productionTurnaround">): string {
  const [min, max] = daysIn(times.productionTurnaround, [5, 7]);
  return inBusinessDays(min + TRANSIT_MIN, max + TRANSIT_MAX);
}

/** The nth given weekday of a month, or the last one when n is -1. */
function nthWeekday(year: number, month: number, weekday: number, n: number): string {
  const d = new Date(Date.UTC(year, n > 0 ? month : month + 1, n > 0 ? 1 : 0));
  const step = n > 0 ? 1 : -1;
  while (d.getUTCDay() !== weekday) d.setUTCDate(d.getUTCDate() + step);
  if (n > 0) d.setUTCDate(d.getUTCDate() + 7 * (n - 1));
  return iso(d);
}

/** Days with no post, and the two eves the workshop is closed. */
function holidaysIn(year: number): Set<string> {
  return new Set([
    `${year}-01-01`,
    nthWeekday(year, 0, 1, 3), // Martin Luther King Jr. Day
    nthWeekday(year, 1, 1, 3), // Presidents' Day
    nthWeekday(year, 4, 1, -1), // Memorial Day
    `${year}-06-19`,
    `${year}-07-04`,
    nthWeekday(year, 8, 1, 1), // Labor Day
    nthWeekday(year, 9, 1, 2), // Columbus Day
    `${year}-11-11`,
    nthWeekday(year, 10, 4, 4), // Thanksgiving
    `${year}-12-24`,
    `${year}-12-25`,
    `${year}-12-31`,
  ]);
}

const holidayCache = new Map<number, Set<string>>();

function iso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isBusinessDay(date: Date): boolean {
  const day = date.getUTCDay();
  if (day === 0 || day === 6) return false;
  const year = date.getUTCFullYear();
  if (!holidayCache.has(year)) holidayCache.set(year, holidaysIn(year));
  return !holidayCache.get(year)!.has(iso(date));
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
}

/** When a piece ordered then arrives, if the proof is approved as it lands. */
export function estimateArrival(times: Times, orderedAt: Date = new Date()): ArrivalWindow {
  const [, proof] = daysIn(times.proofTurnaround, [1, 1]);
  const [min, max] = daysIn(times.productionTurnaround, [5, 7]);
  const approved = addBusinessDays(orderedAt, proof);
  return {
    earliest: addBusinessDays(approved, min + TRANSIT_MIN),
    latest: addBusinessDays(approved, max + TRANSIT_MAX),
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

/** Occasions worth warning about in the next year, in date order. */
function occasionsFrom(now: Date): DatedOccasion[] {
  const year = now.getUTCFullYear();
  return [year, year + 1]
    .flatMap((y) => [
      { label: "Valentine's Day", date: `${y}-02-14` },
      { label: "Mother's Day", date: nthWeekday(y, 4, 0, 2) },
      { label: "Christmas", date: `${y}-12-25` },
    ])
    .filter((o) => o.date >= iso(now));
}

export interface OccasionStatus {
  occasion: DatedOccasion;
  /** Last day to order and still arrive in time, on the slower estimate. */
  cutoff: Date;
  makesIt: boolean;
  daysLeft: number;
}

/** How far ahead an occasion is worth mentioning. */
const NOTICE_DAYS = 75;

/**
 * Whether an order placed now still lands before the next occasion, judged on
 * the slower end of the window — we would rather under-promise.
 */
export function nextOccasion(times: Times, now: Date = new Date()): OccasionStatus | null {
  const occasion = occasionsFrom(now)[0];
  if (!occasion) return null;
  const target = new Date(`${occasion.date}T00:00:00Z`);
  const daysLeft = Math.ceil((target.getTime() - now.getTime()) / 86_400_000);
  if (daysLeft > NOTICE_DAYS) return null;

  // Step back from the occasion; the first day whose slower estimate still
  // lands in time is the last day someone can safely order.
  const cutoff = new Date(target.getTime());
  for (let i = 0; i < 180; i += 1) {
    if (estimateArrival(times, cutoff).latest.getTime() <= target.getTime()) break;
    cutoff.setUTCDate(cutoff.getUTCDate() - 1);
  }
  return {
    occasion,
    cutoff,
    makesIt: iso(now) <= iso(cutoff),
    daysLeft,
  };
}
