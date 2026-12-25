/**
 * Clinics that hand our card to families, keyed by the code printed on it.
 *
 * A code that isn't listed here still works — the order records it and the
 * family still gets the discount, it just can't be greeted by name. Add a
 * clinic here once a pilot starts, with the clay disc size from their kit so
 * every recess is cut to fit without anyone measuring again.
 */
export interface ReferringClinic {
  code: string;
  name: string;
  town: string;
  /** Diameter of the clay disc this clinic's kit produces, in mm. */
  clayDiscMm?: number;
}

export const CLINIC_DISCOUNT_PERCENT = 10;

export const REFERRING_CLINICS: ReferringClinic[] = [
  // Example of the shape — replace with real pilot clinics as they sign on.
  // { code: "DEMO", name: "Example Animal Hospital", town: "Schaumburg, IL", clayDiscMm: 76 },
];

/** One spelling of a code, however it was typed or arrived in an address. */
export function normalizeClinicCode(raw: string): string {
  let text = raw;
  try {
    text = decodeURIComponent(raw);
  } catch {
    // A stray % is part of what they typed, not an escape.
  }
  return text
    .toUpperCase()
    .replace(/[^\p{L}\p{N}&'.\- ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

export function findClinicByCode(code: string): ReferringClinic | undefined {
  const clean = normalizeClinicCode(code);
  return REFERRING_CLINICS.find((c) => c.code.toUpperCase() === clean);
}

export const CLINIC_REFERRAL_STORAGE_KEY = "lp.clinicReferral";

export interface StoredReferral {
  code: string;
  name?: string;
  town?: string;
  clayDiscMm?: number;
  savedAt: string;
}

export function readStoredReferral(): StoredReferral | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CLINIC_REFERRAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredReferral;
    return parsed && typeof parsed.code === "string" ? parsed : null;
  } catch {
    return null;
  }
}

export function storeReferral(ref: StoredReferral) {
  try {
    window.localStorage.setItem(CLINIC_REFERRAL_STORAGE_KEY, JSON.stringify(ref));
  } catch {
    /* private browsing — the code still travels in the URL */
  }
}
